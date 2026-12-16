import test from 'node:test';
import assert from 'node:assert/strict';
import { syncXhs, syncBili, CancelledError } from '../src/sync.mjs';

function createFakeVault() {
  const files = new Map();
  return {
    files,
    exists: async (path) => files.has(path),
    mkdirp: async () => {},
    writeText: async (path, text) => files.set(path, text),
    writeBinary: async (path, data) => files.set(path, data),
  };
}

const baseSettings = {
  rootDir: '内容同步',
  xhsDirName: '小红书',
  biliDirName: 'B站',
  syncXhsBookmarks: true,
  syncXhsLikes: false,
  syncXhsPosts: false,
  syncXhsComments: false,
  xhsCommentLimit: 5,
  downloadXhsVideo: false,
  syncBiliFavorites: true,
  syncBiliToView: false,
  syncBiliSubtitle: false,
  biliFolderIds: [],
  xhsDelayMin: 0,
  xhsDelayMax: 0,
  biliDelayMin: 0,
  biliDelayMax: 0,
  batchSize: 10,
  batchCooldownMin: 0,
  batchCooldownMax: 0,
  forceResync: false,
  dateRangeMode: 'all',
  dateRangeStart: '',
  dateRangeEnd: '',
};

const INSIDE = new Date(2026, 11, 10, 12).getTime();
const OUTSIDE = new Date(2025, 0, 1, 12).getTime();

function ctxWith(client, overrides = {}) {
  const { settings, state, ...rest } = overrides;
  return {
    settings: { ...baseSettings, ...(settings || {}) },
    state: state || { xhs: {}, bili: {} },
    vault: createFakeVault(),
    client,
    request: async () => ({ arrayBuffer: new Uint8Array([1, 2]).buffer }),
    log: () => {},
    onProgress: () => {},
    isCancelled: () => false,
    force: false,
    ...rest,
  };
}

function xhsClientWithTime(time, calls = { getNote: 0 }) {
  return {
    calls,
    getSelfInfo: async () => ({ userId: 'u1', nickname: 'Alice' }),
    listCollected: async () => ({
      notes: [
        { noteId: 'n1', xsecToken: '', xsecSource: 'pc_feed' },
        { noteId: 'n2', xsecToken: '', xsecSource: 'pc_feed' },
      ],
      cursor: '',
      hasMore: false,
    }),
    getNote: async (id) => {
      calls.getNote += 1;
      return {
        note_id: id,
        title: `笔记 ${id}`,
        desc: '正文',
        type: 'normal',
        user: { nickname: '作者' },
        image_list: [],
        tag_list: [],
        interact_info: {},
        time,
      };
    },
    listComments: async () => ({ comments: [] }),
  };
}

test('时间范围外的笔记不落盘，并记住时间避免重复抓详情', async () => {
  const range = {
    dateRangeMode: 'custom',
    dateRangeStart: '2026-12-01',
    dateRangeEnd: '2026-12-13',
  };

  const client = xhsClientWithTime(OUTSIDE);
  const ctx = ctxWith(client, { settings: range });
  const first = await syncXhs(ctx);

  assert.equal(first.created, 0);
  assert.equal(first.filtered, 2);
  assert.equal(client.calls.getNote, 2, '列表不带时间时需要靠详情判断');
  assert.equal(ctx.vault.files.size, 0);
  assert.equal(ctx.state.xhs.n1.filteredAt, OUTSIDE);

  const second = await syncXhs({ ...ctx, client });
  assert.equal(second.filtered, 2);
  assert.equal(client.calls.getNote, 2, '第二次运行命中缓存，不再抓详情');
});

test('时间范围内的笔记正常写入', async () => {
  const ctx = ctxWith(xhsClientWithTime(INSIDE), {
    settings: { dateRangeMode: 'last30', dateRangeStart: '', dateRangeEnd: '' },
  });
  const stats = await syncXhs(ctx);
  assert.equal(stats.created, 2);
  assert.equal(stats.filtered, 0);
  assert.ok(ctx.vault.files.has('内容同步/小红书/Alice/收藏/笔记 n1 - n1.md'));
});

test('B 站按发布时间过滤，不会为范围外视频请求详情', async () => {
  let detailCalls = 0;
  const client = {
    getAccount: async () => ({ isLogin: true, mid: 1, uname: '我' }),
    listFavFolders: async () => [{ id: 100, fid: 1, title: '收藏夹', mediaCount: 2 }],
    listFavMedia: async (id, page) =>
      page === 1
        ? {
            info: {},
            items: [
              { bvid: 'BV1old', title: '旧视频', cover: '', pubtime: Math.floor(OUTSIDE / 1000), favTime: OUTSIDE },
              { bvid: 'BV1new', title: '新视频', cover: '', pubtime: Math.floor(INSIDE / 1000), favTime: INSIDE },
            ],
            hasMore: false,
          }
        : { info: {}, items: [], hasMore: false },
    listToView: async () => [],
    getVideo: async (bvid) => {
      detailCalls += 1;
      return {
        aid: 1,
        bvid,
        cid: 2,
        title: bvid,
        desc: '',
        cover: '',
        duration: 60,
        owner: { mid: 9, name: 'UP' },
        stat: {},
        pubdate: Math.floor(INSIDE / 1000),
        pages: [],
        url: `https://www.bilibili.com/video/${bvid}`,
      };
    },
    getSubtitleText: async () => '',
  };
  const ctx = ctxWith(client, {
    settings: { dateRangeMode: 'custom', dateRangeStart: '2026-12-01', dateRangeEnd: '2026-12-13' },
  });
  const stats = await syncBili(ctx);

  assert.equal(stats.filtered, 1);
  assert.equal(stats.created, 1);
  assert.equal(detailCalls, 1, '只有范围内的视频才请求详情');
  assert.ok(ctx.vault.files.has('内容同步/B站/我/收藏夹/BV1new - BV1new.md'));
});

test('停止后立刻中断，只保留已完成条目的记录', async () => {
  let stop = false;
  const client = xhsClientWithTime(INSIDE);
  const ctx = ctxWith(client);
  ctx.isCancelled = () => stop;
  ctx.onProgress = (stats) => {
    if (stats.created >= 1) stop = true;
  };

  await assert.rejects(() => syncXhs(ctx), (error) => error instanceof CancelledError || error.name === 'CancelledError');
  assert.deepEqual(Object.keys(ctx.state.xhs), ['n1']);
  assert.ok(ctx.vault.files.has('内容同步/小红书/Alice/收藏/笔记 n1 - n1.md'));
  assert.equal(ctx.vault.files.size, 1);
});

test('停止发生在限速等待中时也能立即返回', async () => {
  const client = xhsClientWithTime(INSIDE);
  const ctx = ctxWith(client, { settings: { xhsDelayMin: 5000, xhsDelayMax: 5000 } });
  let stop = false;
  ctx.isCancelled = () => stop;
  setTimeout(() => {
    stop = true;
  }, 120);

  const startedAt = Date.now();
  await assert.rejects(() => syncXhs(ctx));
  const elapsed = Date.now() - startedAt;
  assert.ok(elapsed < 1000, `等待应被中断，实际耗时 ${elapsed}ms`);
  assert.equal(ctx.state.xhs.n1, undefined);
});

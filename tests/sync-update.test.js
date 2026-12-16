import test from 'node:test';
import assert from 'node:assert/strict';
import { syncXhs } from '../src/sync.mjs';

function createFakeVault() {
  const files = new Map();
  return {
    files,
    exists: async (path) => files.has(path),
    mkdirp: async () => {},
    writeText: async (path, text) => files.set(path, text),
    writeBinary: async (path, data) => files.set(path, data),
    remove: async (path) => files.delete(path),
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
  xhsCommentLimit: 0,
  downloadXhsVideo: false,
  syncBiliFavorites: false,
  syncBiliToView: false,
  syncBiliSubtitle: false,
  biliFolderIds: [],
  xhsAlbumIds: [],
  xhsDelayMin: 0,
  xhsDelayMax: 0,
  biliDelayMin: 0,
  biliDelayMax: 0,
  batchSize: 10,
  batchCooldownMin: 0,
  batchCooldownMax: 0,
  forceResync: false,
  detectUpdates: true,
  maxMediaMB: 20,
  dateRangeMode: 'all',
  dateRangeStart: '',
  dateRangeEnd: '',
};

function xhsClient({ title = '灵感卡片', notes, fail = false, images = [] } = {}) {
  const list = notes || [{ noteId: 'n1', xsecToken: '', xsecSource: 'pc_feed' }];
  return {
    getSelfInfo: async () => ({ userId: 'u1', nickname: 'Alice' }),
    listCollected: async () => ({ notes: list, cursor: '', hasMore: false }),
    getNote: async (id) => {
      if (fail) {
        const error = new Error('网络中断');
        error.kind = 'network';
        throw error;
      }
      return {
        note_id: id,
        title,
        desc: '正文',
        type: 'normal',
        user: { nickname: '作者' },
        image_list: images.map((url) => ({ url_default: url })),
        tag_list: [],
        interact_info: {},
        time: 1765000000000,
        last_update_time: 1765000000000,
      };
    },
    listComments: async () => ({ comments: [] }),
  };
}

function makeCtx(client, overrides = {}) {
  return {
    settings: { ...baseSettings, ...(overrides.settings || {}) },
    state: overrides.state || { xhs: {}, bili: {} },
    vault: overrides.vault || createFakeVault(),
    client,
    request: overrides.request || (async () => ({ arrayBuffer: new Uint8Array([1, 2, 3]).buffer })),
    log: () => {},
    onProgress: () => {},
    isCancelled: () => false,
    force: false,
    failures: overrides.failures || [],
    onlyIds: overrides.onlyIds,
  };
}

test('检测更新：标题变化时删掉旧文件、写入新文件', async () => {
  const ctx = makeCtx(xhsClient({ title: '标题A' }));
  const first = await syncXhs(ctx);
  assert.equal(first.created, 1);
  const oldPath = '内容同步/小红书/Alice/收藏/标题A - n1.md';
  assert.ok(ctx.vault.files.has(oldPath));

  const second = await syncXhs({ ...ctx, client: xhsClient({ title: '标题B' }) });
  assert.equal(second.created, 0);
  assert.equal(second.updated, 1);
  assert.equal(ctx.vault.files.has(oldPath), false, '旧文件应被删除');
  assert.ok(ctx.vault.files.has('内容同步/小红书/Alice/收藏/标题B - n1.md'));
  assert.equal(ctx.state.xhs.n1.title, '标题B');
  assert.match(ctx.state.xhs.n1.hash, /^[0-9a-f]{32}$/);
  assert.equal(ctx.state.xhs.n1.sourceUpdatedAt, new Date(1765000000000).toISOString());
});

test('检测更新：内容没变时跳过，不重复写盘', async () => {
  const ctx = makeCtx(xhsClient());
  await syncXhs(ctx);
  const second = await syncXhs({ ...ctx, client: xhsClient() });
  assert.equal(second.created, 0);
  assert.equal(second.updated, 0);
  assert.equal(second.skipped, 1);
});

test('失败条目会带上平台、ID 与错误类型，供只重试使用', async () => {
  const ctx = makeCtx(xhsClient({ fail: true }));
  const stats = await syncXhs(ctx);
  assert.equal(stats.failed, 1);
  assert.equal(ctx.failures.length, 1);
  assert.deepEqual(
    { platform: ctx.failures[0].platform, id: ctx.failures[0].id, kind: ctx.failures[0].kind },
    { platform: 'xhs', id: 'n1', kind: 'network' },
  );
});

test('只重试失败项：指定 ID 集合时只处理这些条目', async () => {
  const twoNotes = [
    { noteId: 'n1', xsecToken: '', xsecSource: 'pc_feed' },
    { noteId: 'n2', xsecToken: '', xsecSource: 'pc_feed' },
  ];
  const ctx = makeCtx(xhsClient({ notes: twoNotes, fail: true }));
  const first = await syncXhs(ctx);
  assert.equal(first.failed, 2);
  assert.equal(ctx.failures.length, 2);

  const retryFailures = [];
  const retry = await syncXhs({
    ...ctx,
    client: xhsClient({ notes: twoNotes }),
    failures: retryFailures,
    onlyIds: new Set(['n2']),
  });
  assert.equal(retry.total, 1);
  assert.equal(retry.created, 1);
  assert.ok(ctx.vault.files.has('内容同步/小红书/Alice/收藏/灵感卡片 - n2.md'));
  assert.equal(ctx.vault.files.has('内容同步/小红书/Alice/收藏/灵感卡片 - n1.md'), false);
});

test('媒体超过大小上限时跳过，不影响笔记落盘', async () => {
  const ctx = makeCtx(xhsClient({ images: ['https://sns-img-bd.xhscdn.com/big.webp'] }), {
    settings: { maxMediaMB: 1 },
    request: async () => ({ arrayBuffer: new Uint8Array(2 * 1024 * 1024).buffer }),
  });
  const stats = await syncXhs(ctx);
  assert.equal(stats.created, 1);
  assert.equal(stats.media, 0);
  assert.equal(ctx.vault.files.has('内容同步/小红书/Alice/媒体/n1/image-1.webp'), false);
  assert.ok(ctx.vault.files.has('内容同步/小红书/Alice/收藏/灵感卡片 - n1.md'));
});

test('媒体下载网络失败会自动重试一次', async () => {
  let calls = 0;
  const ctx = makeCtx(xhsClient({ images: ['https://sns-img-bd.xhscdn.com/a.webp'] }), {
    request: async () => {
      calls += 1;
      if (calls === 1) {
        const error = new Error('下载中断');
        error.kind = 'network';
        throw error;
      }
      return { arrayBuffer: new Uint8Array([1, 2, 3]).buffer };
    },
  });
  const stats = await syncXhs(ctx);
  assert.equal(stats.media, 1);
  assert.equal(calls, 2);
  assert.ok(ctx.vault.files.has('内容同步/小红书/Alice/媒体/n1/image-1.webp'));
});

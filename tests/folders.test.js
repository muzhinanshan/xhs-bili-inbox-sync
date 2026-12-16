import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProfileBoards, normalizeBoardList, XhsClient } from '../src/xhs-client.mjs';
import { normalizeSettings } from '../src/settings.mjs';
import { syncXhs, syncBili } from '../src/sync.mjs';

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
  xhsAlbumIds: [],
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

function makeCtx(client, settings = {}) {
  return {
    settings: { ...baseSettings, ...settings },
    state: { xhs: {}, bili: {} },
    vault: createFakeVault(),
    client,
    request: async () => ({ arrayBuffer: new Uint8Array([1]).buffer }),
    log: () => {},
    onProgress: () => {},
    isCancelled: () => false,
    force: false,
  };
}

const note = (id) => ({
  notes: [
    {
      noteId: id,
      xsecToken: '',
      xsecSource: 'pc_feed',
    },
  ],
  cursor: '',
  hasMore: false,
});

test('从个人主页 SSR 解析收藏专辑', () => {
  const html = `<!DOCTYPE html><html><body><script>window.__INITIAL_STATE__={"board":{"userBoardList":[{"id":"b1","name":"做饭","total":2,"privacy":0},{"id":"b2","name":"ai工具","total":4}],"isLoadingBoardList":false}}</script></body></html>`;
  const boards = parseProfileBoards(html);
  assert.deepEqual(boards, [
    { id: 'b1', name: '做饭', total: 2, privacy: 0 },
    { id: 'b2', name: 'ai工具', total: 4, privacy: 0 },
  ]);
  assert.equal(parseProfileBoards(''), null);
  assert.equal(parseProfileBoards('<html>没有状态</html>'), null);
  assert.equal(parseProfileBoards('__INITIAL_STATE__={"board":{}}'), null);
});

test('宽容解析专辑列表：多种字段名与去重', () => {
  const form1 = { boards: [{ board_id: 'b1', name: '做饭', note_count: 2 }] };
  const form2 = { data: { userBoardList: [{ id: 'b2', title: 'ai工具', total: 4 }] } };
  assert.deepEqual(normalizeBoardList(form1), [{ id: 'b1', name: '做饭', total: 2, privacy: 0 }]);
  assert.deepEqual(normalizeBoardList(form2), [{ id: 'b2', name: 'ai工具', total: 4, privacy: 0 }]);
  assert.deepEqual(normalizeBoardList({ unrelated: [] }), []);
});

test('专辑列表按 page 分页拉取全量并去重', async () => {
  const seenPages = [];
  const client = new XhsClient({
    cookie: 'a1=x; web_session=y',
    request: async ({ url }) => {
      if (url.includes('/api/sns/web/v1/board/user')) {
        const page = Number(new URL(url).searchParams.get('page'));
        seenPages.push(page);
        const start = (page - 1) * 30 + 1;
        const boards = [];
        for (let i = start; i < start + 30 && i <= 65; i += 1) {
          boards.push({ id: `b${i}`, name: `专辑${i}`, total: i });
        }
        return { status: 200, json: { code: 0, data: { boards } } };
      }
      return { status: 200, text: '' };
    },
  });
  const boards = await client.listBoards('u1');
  assert.deepEqual(seenPages, [1, 2, 3]);
  assert.equal(boards.length, 65);
  assert.equal(boards[0].id, 'b1');
  assert.equal(boards[64].id, 'b65');
});

test('专辑 API 不可用时回退 SSR（约 30 个）', async () => {
  const client = new XhsClient({
    cookie: 'a1=x; web_session=y',
    request: async ({ url }) => {
      if (url.includes('/api/sns/web/v1/board/user')) {
        return { status: 500, json: null };
      }
      return {
        status: 200,
        text: '<script>__INITIAL_STATE__={"board":{"userBoardList":[{"id":"s1","name":"SSR专辑","total":9}]}}</script>',
      };
    },
  });
  const boards = await client.listBoards('u1');
  assert.equal(boards.length, 1);
  assert.equal(boards[0].id, 's1');
});

test('全不选设置项能被归一化保留', () => {
  assert.equal(normalizeSettings({ xhsAlbumNone: true, biliFolderNone: true }).xhsAlbumNone, true);
  assert.equal(normalizeSettings({ xhsAlbumNone: true, biliFolderNone: true }).biliFolderNone, true);
});

test('勾选专辑后只按专辑同步，不再拉全部收藏', async () => {
  const calls = { album: 0, collected: 0 };
  const client = {
    getSelfInfo: async () => ({ userId: 'u1', nickname: 'Alice' }),
    listBoardNotes: async (albumId) => {
      calls.album += 1;
      assert.equal(albumId, 'b1');
      return note('n-album');
    },
    listCollected: async () => {
      calls.collected += 1;
      return note('n-all');
    },
    getNote: async (id) => ({
      note_id: id,
      title: `笔记 ${id}`,
      desc: '',
      type: 'normal',
      user: { nickname: '作者' },
      image_list: [],
      tag_list: [],
      interact_info: {},
      time: 0,
    }),
    listComments: async () => ({ comments: [] }),
  };
  const ctx = makeCtx(client, { xhsAlbumIds: ['b1'] });
  const stats = await syncXhs(ctx);

  assert.equal(stats.created, 1);
  assert.equal(calls.album, 1);
  assert.equal(calls.collected, 0);
  assert.ok(ctx.vault.files.has('内容同步/小红书/Alice/收藏/笔记 n-album - n-album.md'));
});

test('专辑为空时回退为同步全部收藏', async () => {
  let collected = 0;
  const client = {
    getSelfInfo: async () => ({ userId: 'u1', nickname: 'Alice' }),
    listBoardNotes: async () => ({ notes: [], cursor: '', hasMore: false }),
    listCollected: async () => {
      collected += 1;
      return note('n-all');
    },
    getNote: async (id) => ({
      note_id: id,
      title: '兜底笔记',
      desc: '',
      type: 'normal',
      user: { nickname: '作者' },
      image_list: [],
      tag_list: [],
      interact_info: {},
      time: 0,
    }),
    listComments: async () => ({ comments: [] }),
  };
  const ctx = makeCtx(client, { xhsAlbumIds: ['b1'] });
  const stats = await syncXhs(ctx);
  assert.equal(collected, 1);
  assert.equal(stats.created, 1);
});

test('B 站所选收藏夹不存在时回退为全部收藏夹', async () => {
  const visited = [];
  const client = {
    getAccount: async () => ({ isLogin: true, mid: 1, uname: '我' }),
    listFavFolders: async () => [
      { id: 100, fid: 1, title: '学习', mediaCount: 2 },
      { id: 101, fid: 2, title: '娱乐', mediaCount: 3 },
    ],
    listFavMedia: async (folderId) => {
      visited.push(folderId);
      return {
        info: {},
        items: [{ bvid: `BV${folderId}`, title: `视频 ${folderId}`, cover: '', pubtime: 0 }],
        hasMore: false,
      };
    },
    listToView: async () => [],
    getVideo: async (bvid) => ({
      aid: 1,
      bvid,
      cid: 2,
      title: bvid,
      desc: '',
      cover: '',
      duration: 60,
      owner: { mid: 9, name: 'UP' },
      stat: {},
      pubdate: 0,
      pages: [],
      url: `https://www.bilibili.com/video/${bvid}`,
    }),
    getSubtitleText: async () => '',
  };
  const ctx = makeCtx(client, { biliFolderIds: [999] });
  const stats = await syncBili(ctx);
  assert.deepEqual(visited, [100, 101]);
  assert.equal(stats.created, 2);
});

test('设置里的收藏夹选择会持久化并归一化', () => {
  const settings = normalizeSettings({ xhsAlbumIds: 'b1, b2 ', biliFolderIds: '100,101' });
  assert.deepEqual(settings.xhsAlbumIds, ['b1', 'b2']);
  assert.deepEqual(settings.biliFolderIds, [100, 101]);
  assert.deepEqual(normalizeSettings({}).xhsAlbumIds, []);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { syncXhs, syncBili } from '../src/sync.mjs';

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

const settings = {
  rootDir: '内容同步',
  xhsDirName: '小红书',
  biliDirName: 'B站',
  syncXhsBookmarks: true,
  syncXhsLikes: false,
  syncXhsPosts: false,
  syncXhsComments: true,
  xhsCommentLimit: 2,
  downloadXhsVideo: false,
  syncBiliFavorites: true,
  syncBiliToView: true,
  syncBiliSubtitle: true,
  biliFolderIds: [],
  xhsDelayMin: 0,
  xhsDelayMax: 0,
  biliDelayMin: 0,
  biliDelayMax: 0,
  batchSize: 10,
  batchCooldownMin: 0,
  batchCooldownMax: 0,
  forceResync: false,
};

function baseCtx(overrides = {}) {
  return {
    settings,
    state: { xhs: {}, bili: {} },
    vault: createFakeVault(),
    request: async () => ({ arrayBuffer: new Uint8Array([1, 2, 3, 4]).buffer }),
    log: () => {},
    onProgress: () => {},
    isCancelled: () => false,
    force: false,
    ...overrides,
  };
}

const xhsNote = {
  note_id: 'n1',
  title: '灵感卡片整理法',
  desc: '把碎片想法写成卡片。',
  type: 'normal',
  user: { nickname: 'creator', user_id: 'creator1' },
  image_list: [{ url_default: 'https://sns-img-bd.xhscdn.com/abc?imageView2/format/webp' }],
  tag_list: [{ name: '知识管理' }],
  interact_info: { liked_count: '1.2万', collected_count: '340', comment_count: '12', share_count: '8' },
  time: 1765000000000,
};

function fakeXhsClient() {
  return {
    getSelfInfo: async () => ({ userId: 'u1', nickname: 'Alice' }),
    listCollected: async () => ({
      notes: [{ noteId: 'n1', xsecToken: 'tok', xsecSource: 'pc_feed' }],
      cursor: '',
      hasMore: false,
    }),
    listLiked: async () => ({ notes: [], cursor: '', hasMore: false }),
    listPosted: async () => ({ notes: [], cursor: '', hasMore: false }),
    getNote: async () => ({ ...xhsNote }),
    listComments: async () => ({
      comments: [
        { content: '收藏了', like_count: '12', create_time: 1765000000000, user_info: { nickname: '小明' } },
        { content: '同感', like_count: '3', user_info: { nickname: '小红' } },
        { content: '第三条不该出现', like_count: '1', user_info: { nickname: '路人' } },
      ],
    }),
  };
}

test('小红书同步写入笔记与媒体，重复运行自动跳过', async () => {
  const ctx = baseCtx({ client: fakeXhsClient() });
  const first = await syncXhs(ctx);

  assert.equal(first.created, 1);
  assert.equal(first.failed, 0);
  assert.equal(first.media, 1);

  const notePath = '内容同步/小红书/Alice/收藏/灵感卡片整理法 - n1.md';
  assert.ok(ctx.vault.files.has(notePath), '笔记文件未生成');
  const note = ctx.vault.files.get(notePath);
  assert.match(note, /sourceId: "n1"/);
  assert.match(note, /liked: 12000/);
  assert.match(note, /收藏了/);
  assert.doesNotMatch(note, /第三条不该出现/);
  assert.ok(
    ctx.vault.files.has('内容同步/小红书/Alice/媒体/n1/image-1.webp'),
    '封面图片未落盘',
  );

  const second = await syncXhs({ ...ctx, client: fakeXhsClient() });
  assert.equal(second.created, 0);
  assert.equal(second.skipped, 1);
});

test('B 站同步写入收藏夹与稍后再看笔记，并落封面和字幕', async () => {
  const client = {
    getAccount: async () => ({ isLogin: true, mid: 42, uname: '我' }),
    listFavFolders: async () => [{ id: 100, fid: 1, title: '知识管理', mediaCount: 1 }],
    listFavMedia: async (id, page) =>
      page === 1
        ? {
            info: { title: '知识管理', mediaCount: 1 },
            items: [
              {
                id: 1001,
                type: 2,
                bvid: 'BV1xx411c7mD',
                title: '视频A',
                cover: 'https://i0.hdslb.com/cover.jpg',
                duration: 70,
                upper: 'UP',
                upperMid: 9,
                play: 100,
                danmaku: 2,
                collect: 5,
                pubtime: 1765000000,
                favTime: 1765000000000,
              },
            ],
            hasMore: false,
          }
        : { info: {}, items: [], hasMore: false },
    listToView: async () => [
      {
        bvid: 'BV1yy411c7mE',
        aid: 2,
        title: '稍后看的视频',
        cover: 'https://i0.hdslb.com/cover2.jpg',
        duration: 30,
        upper: 'UP2',
        upperMid: 10,
        pubtime: 1765000000,
        favTime: 1765000000000,
      },
    ],
    getVideo: async (bvid) => ({
      aid: bvid === 'BV1yy411c7mE' ? 2 : 1,
      bvid,
      cid: 3,
      title: bvid === 'BV1yy411c7mE' ? '稍后看的视频' : '视频A',
      desc: '简介',
      cover: 'https://i0.hdslb.com/cover.jpg',
      duration: 70,
      tname: '软件',
      owner: { mid: 9, name: 'UP' },
      stat: { view: 100, danmaku: 2, reply: 1, favorite: 5, coin: 1, share: 0, like: 3 },
      pubdate: 1765000000,
      pages: [],
      url: `https://www.bilibili.com/video/${bvid}`,
    }),
    getSubtitleText: async () => '第一行字幕\n第二行字幕',
  };

  const ctx = baseCtx({ client });
  const stats = await syncBili(ctx);

  assert.equal(stats.created, 2);
  assert.equal(stats.failed, 0);
  assert.ok(ctx.vault.files.has('内容同步/B站/我/知识管理/视频A - BV1xx411c7mD.md'));
  assert.ok(ctx.vault.files.has('内容同步/B站/我/稍后再看/稍后看的视频 - BV1yy411c7mE.md'));
  assert.ok(ctx.vault.files.has('内容同步/B站/我/媒体/BV1xx411c7mD/cover.jpg'));

  const note = ctx.vault.files.get('内容同步/B站/我/知识管理/视频A - BV1xx411c7mD.md');
  assert.match(note, /sourcePlatform: "bilibili"/);
  assert.match(note, /## 字幕/);
  assert.match(note, /第一行字幕/);
});

test('未登录的 B 站账号会直接报错，不产生空文件', async () => {
  const ctx = baseCtx({
    client: {
      getAccount: async () => ({ isLogin: false, mid: 0, uname: '' }),
    },
  });
  await assert.rejects(() => syncBili(ctx), /未登录/);
  assert.equal(ctx.vault.files.size, 0);
});

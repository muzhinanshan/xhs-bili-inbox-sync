import test from 'node:test';
import assert from 'node:assert/strict';
import { syncXhs } from '../src/sync.mjs';
import { createQuotaGuard, normalizeUsage, QuotaExceededError } from '../src/quota.mjs';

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
  syncBiliFavorites: false,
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
const OLD = new Date(2025, 0, 1, 12).getTime();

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

function createClient(time) {
  return {
    getSelfInfo: async () => ({ userId: 'u1', nickname: 'Alice' }),
    listCollected: async () => ({
      notes: [
        { noteId: 'n1', xsecToken: '', xsecSource: 'pc_feed' },
        { noteId: 'n2', xsecToken: '', xsecSource: 'pc_feed' },
      ],
      cursor: '',
      hasMore: false,
    }),
    getNote: async (id) => ({
      note_id: id,
      title: `笔记 ${id}`,
      desc: '正文',
      type: 'normal',
      user: { nickname: '作者' },
      image_list: [],
      tag_list: [],
      interact_info: {},
      time,
    }),
    listComments: async () => ({ comments: [] }),
  };
}

function makeCtx({ usage, settings = {}, vault = createFakeVault() }) {
  const quota = createQuotaGuard({ usage, persist: async () => {} });
  return {
    settings: { ...baseSettings, ...settings },
    state: { xhs: {}, bili: {} },
    vault,
    client: createClient(settings.__time ?? INSIDE),
    quota,
    request: async () => ({ arrayBuffer: new Uint8Array([1]).buffer }),
    log: () => {},
    onProgress: () => {},
    isCancelled: () => false,
    force: false,
  };
}

test('额度只剩 1 条时写入第 1 篇后停止，并抛出额度错误', async () => {
  const usage = normalizeUsage({ used: 29 });
  const ctx = makeCtx({ usage });

  await assert.rejects(() => syncXhs(ctx), (error) => error instanceof QuotaExceededError);
  assert.equal(usage.used, 30);
  assert.deepEqual(Object.keys(ctx.state.xhs), ['n1']);
  assert.equal(ctx.vault.files.size, 1);
});

test('已存在的笔记跳过不占额度，额度为 0 时遇到新笔记才停止', async () => {
  const usage = normalizeUsage({ used: 30 });
  const ctx = makeCtx({ usage });
  ctx.state.xhs.n1 = { path: '内容同步/小红书/Alice/收藏/笔记 n1 - n1.md', syncedAt: '' };
  ctx.vault.files.set('内容同步/小红书/Alice/收藏/笔记 n1 - n1.md', '已存在');

  await assert.rejects(() => syncXhs(ctx), (error) => error instanceof QuotaExceededError);
  assert.equal(usage.used, 30, '跳过不应扣额度');
  assert.equal(ctx.vault.files.size, 1, '跳过的笔记不应重复写入');
});

test('额度剩 1 条时，跳过 1 篇 + 新增 1 篇刚好用完且不报错', async () => {
  const usage = normalizeUsage({ used: 29 });
  const ctx = makeCtx({ usage });
  ctx.state.xhs.n1 = { path: '内容同步/小红书/Alice/收藏/笔记 n1 - n1.md', syncedAt: '' };
  ctx.vault.files.set('内容同步/小红书/Alice/收藏/笔记 n1 - n1.md', '已存在');

  const stats = await syncXhs(ctx);
  assert.equal(stats.skipped, 1);
  assert.equal(stats.created, 1);
  assert.equal(usage.used, 30);
});

test('时间范围外与失败的条目都不扣额度', async () => {
  const usage = normalizeUsage({ used: 30 });
  const ctx = makeCtx({
    usage,
    settings: { dateRangeMode: 'custom', dateRangeStart: '2026-12-01', dateRangeEnd: '2026-12-13', __time: OLD },
  });
  // 额度已用完，但所有条目都在范围外，不应抛额度错误
  const stats = await syncXhs(ctx);
  assert.equal(stats.filtered, 2);
  assert.equal(usage.used, 30);
});

test('永久授权后不再受额度限制', async () => {
  const usage = normalizeUsage({ used: 500, lifetime: true });
  const ctx = makeCtx({ usage });
  const stats = await syncXhs(ctx);
  assert.equal(stats.created, 2);
  assert.equal(usage.used, 500);
});

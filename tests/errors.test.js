import test from 'node:test';
import assert from 'node:assert/strict';
import { XhsClient } from '../src/xhs-client.mjs';
import { BiliClient } from '../src/bili-client.mjs';
import { classifyError, isRetryable, withRetry, backoffSeconds, describeError } from '../src/errors.mjs';

test('错误分型：按 kind 与 HTTP 状态归一', () => {
  assert.equal(classifyError({ status: 429 }), 'ratelimit');
  assert.equal(classifyError({ status: 404 }), 'notfound');
  assert.equal(classifyError({ status: 403 }), 'auth');
  assert.equal(classifyError({ kind: 'captcha' }), 'captcha');
  assert.equal(classifyError({ kind: 'parse' }), 'parse');
  assert.equal(classifyError(new Error('boom')), 'api');
});

test('只有瞬时错误可重试', () => {
  assert.equal(isRetryable({ kind: 'network' }), true);
  assert.equal(isRetryable({ kind: 'parse' }), true);
  assert.equal(isRetryable({ kind: 'ratelimit' }), false, '限流交给整平台退避，不在请求层重试');
  assert.equal(isRetryable({ kind: 'auth' }), false);
  assert.equal(isRetryable({ kind: 'notfound' }), false);
});

test('withRetry 对瞬时错误重试一次，对登录失效不重试', async () => {
  let calls = 0;
  const result = await withRetry(
    async () => {
      calls += 1;
      if (calls === 1) {
        const error = new Error('socket hang up');
        error.kind = 'network';
        throw error;
      }
      return 'ok';
    },
    { waitMs: 0 },
  );
  assert.equal(result, 'ok');
  assert.equal(calls, 2);

  let authCalls = 0;
  await assert.rejects(() =>
    withRetry(
      async () => {
        authCalls += 1;
        const error = new Error('登录已失效');
        error.kind = 'auth';
        throw error;
      },
      { waitMs: 0 },
    ),
  );
  assert.equal(authCalls, 1);
});

test('小红书网络失败自动重试一次后成功', async () => {
  let calls = 0;
  const request = async () => {
    calls += 1;
    if (calls === 1) throw new Error('socket hang up');
    return {
      status: 200,
      json: { success: true, code: 0, data: { user: { user_id: 'u1', nickname: 'A' } } },
    };
  };
  const client = new XhsClient({ cookie: 'a1=abc; webId=def', request });
  const account = await client.getSelfInfo();
  assert.equal(account.userId, 'u1');
  assert.equal(calls, 2);
});

test('小红书 429 判定为限流且不重试', async () => {
  let calls = 0;
  const request = async () => {
    calls += 1;
    return { status: 429, json: {} };
  };
  const client = new XhsClient({ cookie: 'a1=abc', request });
  await assert.rejects(
    () => client.getSelfInfo(),
    (error) => error.kind === 'ratelimit',
  );
  assert.equal(calls, 1);
});

test('B 站 412 判定为风控，退避秒数按 60/180/540 递增', async () => {
  const client = new BiliClient({
    cookie: 'SESSDATA=x',
    request: async () => ({ status: 412, json: null }),
  });
  await assert.rejects(
    () => client.getAccount({ force: true }),
    (error) => error.kind === 'captcha',
  );
  assert.deepEqual([0, 1, 2, 9].map(backoffSeconds), [60, 180, 540, 540]);
});

test('describeError 带上类型与处理建议', () => {
  const text = describeError({ kind: 'auth', message: '登录已失效' });
  assert.match(text, /登录失效/);
  assert.match(text, /重新扫码/);
});

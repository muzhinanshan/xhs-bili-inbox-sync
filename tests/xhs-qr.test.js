import test from 'node:test';
import assert from 'node:assert/strict';
import { XhsClient } from '../src/xhs-client.mjs';

function createFakeRequest(handlers) {
  const calls = [];
  const request = async (options) => {
    calls.push(options);
    const handler = handlers(options);
    return { status: 200, headers: {}, text: '', ...handler };
  };
  return { request, calls };
}

test('生成二维码会带上签名并返回 qr_id / code / url', async () => {
  const { request, calls } = createFakeRequest(() => ({
    json: {
      success: true,
      code: 0,
      data: { qr_id: '15081797174994437', code: '845270', url: 'https://www.xiaohongshu.com/mobile/login?qrId=1' },
    },
  }));
  const client = new XhsClient({ cookie: '', request });
  const qr = await client.createQrLogin();

  assert.equal(qr.qrId, '15081797174994437');
  assert.equal(qr.code, '845270');
  assert.match(qr.url, /xiaohongshu\.com\/mobile\/login/);
  assert.equal(calls[0].method, 'POST');
  assert.match(calls[0].url, /login\/qrcode\/create$/);
  assert.equal(calls[0].body, JSON.stringify({ qr_type: 1 }));
  // 没有 Cookie 时会自动补一个客户端标识，否则签名无法生成
  assert.match(client.cookie, /a1=/);
  assert.match(client.cookie, /webId=/);
  assert.ok(calls[0].headers['x-s'].startsWith('XYS_'));
});

test('轮询状态映射：待扫码 / 已扫码 / 已过期', async () => {
  for (const [codeStatus, expected] of [
    [0, 'waiting'],
    [1, 'scanned'],
    [3, 'expired'],
  ]) {
    const { request } = createFakeRequest(() => ({
      json: { success: true, code: 0, data: { code_status: codeStatus } },
    }));
    const client = new XhsClient({ cookie: 'a1=abc; webId=def', request });
    const result = await client.queryQrLogin('q1', 'c1');
    assert.equal(result.status, expected);
  }
});

test('确认登录后把 login_info 与 Set-Cookie 合并进本地 Cookie', async () => {
  const { request } = createFakeRequest(() => ({
    headers: { 'set-cookie': 'web_session=from_header; Path=/; HttpOnly' },
    json: {
      success: true,
      code: 0,
      data: { code_status: 2, login_info: { session: 'from_info', user_id: 'u1' } },
    },
  }));
  const client = new XhsClient({ cookie: 'a1=abc; webId=def', request });
  const result = await client.queryQrLogin('q1', 'c1');

  assert.equal(result.status, 'confirmed');
  assert.match(client.cookie, /a1=abc/);
  assert.match(client.cookie, /web_session=from_header/);
  assert.equal(client.cookieDict.web_session, 'from_header');
});

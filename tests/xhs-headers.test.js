import test from 'node:test';
import assert from 'node:assert/strict';
import { buildXhsHeaders } from '../src/xhs-headers.mjs';
import { parseCookie } from '../src/util.mjs';

const cookie = {
  a1: '187d2defea8dz1fgwydnci40kw265ikh9fsxn66qs50000726043',
  webId: 'ba57f42593b9e55840a289fa0b755374',
  web_session: '0400698abc',
};

test('小红书请求头包含签名与风控标识', () => {
  const headers = buildXhsHeaders({
    method: 'GET',
    uri: '/api/sns/web/v2/user/me',
    params: {},
    cookie,
  });
  assert.match(headers['x-s'], /^XYS_/);
  assert.ok(headers['x-s'].length > 60);
  assert.match(headers['x-t'], /^\d{13}$/);
  assert.ok(headers['x-s-common'].length > 20);
  assert.match(headers['x-b3-traceid'], /^[0-9a-f]{16}$/);
  assert.match(headers['x-xray-traceid'], /^[0-9a-f]{32}$/);
});

test('GET 参数与 POST body 都会参与签名', () => {
  const get = buildXhsHeaders({
    method: 'GET',
    uri: '/api/sns/web/v1/user_posted',
    params: { user_id: '123', num: 30, cursor: '' },
    cookie,
  });
  const post = buildXhsHeaders({
    method: 'POST',
    uri: '/api/sns/web/v1/feed',
    params: { source_note_id: 'abc', xsec_token: 'tok' },
    cookie,
  });
  assert.notEqual(get['x-s'], post['x-s']);
  assert.ok(post['x-s'].startsWith('XYS_'));
});

test('parseCookie 解析浏览器复制的 Cookie 串', () => {
  const dict = parseCookie(' a1=abc; web_session=xyz ; empty=; broken');
  assert.deepEqual(dict, { a1: 'abc', web_session: 'xyz', empty: '' });
});

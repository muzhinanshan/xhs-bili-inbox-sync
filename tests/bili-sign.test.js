import test from 'node:test';
import assert from 'node:assert/strict';
import { md5 } from '../src/crypto.mjs';
import { mixinKey, signWbi, keyFromUrl } from '../src/bili-sign.mjs';

test('WBI mixin_key 与官方文档示例一致', () => {
  const imgKey = '7cd084941338484aae1ad9425b84077c';
  const subKey = '4932caff0ff746eab6f01bf08b70ac45';
  assert.equal(mixinKey(imgKey, subKey), 'ea1db124af3c7062474693fa704f4ff8');
});

test('WBI 签名与文档中的示例串一致', () => {
  const signed = signWbi(
    { foo: '114', bar: '514', zab: 1919810 },
    {
      imgKey: '7cd084941338484aae1ad9425b84077c',
      subKey: '4932caff0ff746eab6f01bf08b70ac45',
      wts: 1702204169,
    },
  );
  const expected = md5('bar=514&foo=114&wts=1702204169&zab=1919810ea1db124af3c7062474693fa704f4ff8');
  assert.equal(signed.w_rid, expected);
  assert.equal(signed.wts, 1702204169);
});

test('WBI 参数按键名排序且过滤 !\'()* 字符', () => {
  const signed = signWbi(
    { b: "a!b", a: "x'y" },
    { imgKey: 'k'.repeat(32), subKey: 's'.repeat(32), wts: 1700000000 },
  );
  const query = 'a=xy&b=ab&wts=1700000000';
  assert.equal(signed.w_rid, md5(query + mixinKey('k'.repeat(32), 's'.repeat(32))));
});

test('keyFromUrl 取文件名前缀', () => {
  assert.equal(
    keyFromUrl('https://i0.hdslb.com/bfs/wbi/7cd084941338484aae1ad9425b84077c.png'),
    '7cd084941338484aae1ad9425b84077c',
  );
});

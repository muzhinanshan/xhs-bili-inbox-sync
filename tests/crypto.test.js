import test from 'node:test';
import assert from 'node:assert/strict';
import { md5 } from '../src/crypto.mjs';

test('md5 与标准测试向量一致', () => {
  assert.equal(md5(''), 'd41d8cd98f00b204e9800998ecf8427e');
  assert.equal(md5('abc'), '900150983cd24fb0d6963f7d28e17f72');
  assert.equal(md5('message digest'), 'f96b697d7cb7938d525a2f31aaf161d0');
  assert.equal(md5('12345678901234567890123456789012345678901234567890123456789012345678901234567890'), '57edf4a22be3c955ac49da2e2107b67a');
});

test('md5 支持中文（UTF-8 编码）', () => {
  assert.equal(md5('中文'), 'a7bac2239fcdcb3a067903d8077c4a07');
});

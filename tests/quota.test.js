import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIFETIME_PLAN,
  TRIAL_PLAN,
  BOOST_PLAN,
  PRICING,
  UPGRADE_HINT,
  createQuotaGuard,
  describeQuota,
  generateLicenseCode,
  normalizeBuyLink,
  normalizeUsage,
  parseLicenseCode,
  redeemLicense,
  remainingQuota,
} from '../src/quota.mjs';

test('默认试用 30 条，累计计数不按次重置', () => {
  const usage = normalizeUsage(undefined);
  assert.equal(usage.used, 0);
  assert.equal(remainingQuota(usage), 30);

  const once = normalizeUsage({ used: 7 });
  assert.equal(remainingQuota(once), 23);
});

test('加油包可叠加，永久版不限量', () => {
  assert.equal(remainingQuota(normalizeUsage({ used: 10, bonus: 200 })), 220);
  assert.equal(remainingQuota(normalizeUsage({ used: 999, lifetime: true })), Infinity);
});

test('consume 只在成功入库时累加并立即持久化', async () => {
  let saves = 0;
  const usage = normalizeUsage({});
  const guard = createQuotaGuard({
    usage,
    persist: async () => {
      saves += 1;
    },
  });
  assert.equal(guard.remaining, 30);
  await guard.consume();
  assert.equal(usage.used, 1);
  assert.equal(guard.remaining, 29);
  assert.equal(saves, 1);
});

test('永久版 consume 不累计已用条数', async () => {
  const usage = normalizeUsage({ lifetime: true });
  const guard = createQuotaGuard({ usage, persist: async () => {} });
  assert.equal(guard.unlimited, true);
  await guard.consume();
  assert.equal(usage.used, 0);
  assert.equal(guard.remaining, Infinity);
});

test('授权码生成后可通过离线校验并识别类型', () => {
  for (const type of ['lifetime', 'extra']) {
    const code = generateLicenseCode(type);
    assert.match(code, /^XHS-[LB]-[0-9A-Z]{8}-[0-9A-Z]{8}$/);
    const parsed = parseLicenseCode(code);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.type, type);
  }
});

test('授权码大小写与空格容错，抄错则校验失败', () => {
  const code = generateLicenseCode('lifetime');
  assert.equal(parseLicenseCode(` ${code.toLowerCase()} `).ok, true);
  const tampered = code.slice(0, -1) + (code.endsWith('0') ? '1' : '0');
  assert.equal(parseLicenseCode(tampered).ok, false);
  assert.equal(parseLicenseCode(tampered).reason, 'checksum');
  assert.equal(parseLicenseCode('XHS-L-123').reason, 'format');
});

test('永久码解锁不限量，加油包叠加 100，重复码拒绝', () => {
  const start = normalizeUsage({ used: 30 });
  assert.equal(remainingQuota(start), 0);

  const lifetimeCode = generateLicenseCode('lifetime');
  const first = redeemLicense(start, lifetimeCode);
  assert.equal(first.ok, true);
  assert.equal(first.usage.lifetime, true);
  assert.equal(remainingQuota(first.usage), Infinity);

  const boostCode = generateLicenseCode('extra');
  const second = redeemLicense(start, boostCode);
  assert.equal(second.ok, true);
  assert.equal(second.usage.bonus, 100);
  assert.equal(remainingQuota(second.usage), 100);

  const again = redeemLicense(second.usage, boostCode);
  assert.equal(again.ok, false);
  assert.equal(again.reason, 'used');
});

test('价格文案：永久档最前，含划线恢复价与早鸟价', () => {
  assert.equal(PRICING[0].id, 'lifetime');
  assert.equal(LIFETIME_PLAN.originalLabel, '后续恢复价 ¥29');
  assert.match(LIFETIME_PLAN.priceLabel, /早鸟价 ¥9\.9 · 一次买断/);
  assert.equal(TRIAL_PLAN.price, '¥0');
  assert.equal(BOOST_PLAN.price, '¥5');
  assert.match(BOOST_PLAN.detail, /\+100 条，可叠加/);
  assert.equal(UPGRADE_HINT, '再加 ¥4.9 就是永久不限量');
});

test('购买链接只接受 http(s)，未配置或非法值返回空', () => {
  assert.equal(normalizeBuyLink(''), '');
  assert.equal(normalizeBuyLink('   '), '');
  assert.equal(normalizeBuyLink('javascript:alert(1)'), '');
  assert.equal(normalizeBuyLink('ftp://a.com/x'), '');
  assert.equal(normalizeBuyLink('https://a.com/x'), 'https://a.com/x');
});

test('额度描述可读', () => {
  assert.match(describeQuota(normalizeUsage({ used: 20 })), /剩余 10 条/);
  assert.match(describeQuota(normalizeUsage({ lifetime: true, used: 3 })), /永久不限量/);
});

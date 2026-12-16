import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveDateRange, inDateRange, toMs } from '../src/date-range.mjs';

const now = new Date(2026, 11, 13, 15, 30, 0); // 2026-12-13 15:30 本地时间

test('全部时间不过滤', () => {
  assert.equal(resolveDateRange({ dateRangeMode: 'all' }, now), null);
  assert.equal(inDateRange(0, null), true);
  assert.equal(inDateRange(1765000000000, null), true);
});

test('近 7/30/90 天包含今天并覆盖整天', () => {
  const range7 = resolveDateRange({ dateRangeMode: 'last7' }, now);
  assert.equal(range7.label, '2026-12-07 ~ 2026-12-13');
  assert.equal(new Date(range7.startMs).getHours(), 0);
  assert.equal(new Date(range7.endMs).getHours(), 23);

  const range30 = resolveDateRange({ dateRangeMode: 'last30' }, now);
  assert.equal(range30.label, '2026-11-14 ~ 2026-12-13');

  const range90 = resolveDateRange({ dateRangeMode: 'last90' }, now);
  assert.equal(range90.label, '2026-09-15 ~ 2026-12-13');
});

test('区间边界包含起止当天', () => {
  const range = resolveDateRange(
    { dateRangeMode: 'custom', dateRangeStart: '2026-12-01', dateRangeEnd: '2026-12-13' },
    now,
  );
  assert.equal(range.label, '2026-12-01 ~ 2026-12-13');
  const start = new Date(2026, 11, 1, 0, 0, 0).getTime();
  const end = new Date(2026, 11, 13, 23, 59, 59, 999).getTime();
  assert.equal(inDateRange(start, range), true);
  assert.equal(inDateRange(end, range), true);
  assert.equal(inDateRange(start - 1, range), false);
  assert.equal(inDateRange(end + 1, range), false);
});

test('只填起始或结束日期时另一端不受限', () => {
  const startOnly = resolveDateRange({ dateRangeMode: 'custom', dateRangeStart: '2026-12-01' }, now);
  assert.equal(startOnly.label, '2026-12-01 ~ 2026-12-13');

  const endOnly = resolveDateRange({ dateRangeMode: 'custom', dateRangeEnd: '2026-12-01' }, now);
  assert.equal(endOnly.label, '不限 ~ 2026-12-01');
  assert.equal(inDateRange(1000 * 1000 * 1000, endOnly), true);
});

test('起止日期填反时自动对调，都为空时不过滤', () => {
  const range = resolveDateRange(
    { dateRangeMode: 'custom', dateRangeStart: '2026-12-10', dateRangeEnd: '2026-12-01' },
    now,
  );
  assert.ok(range.startMs < range.endMs);
  assert.equal(inDateRange(new Date(2026, 11, 5).getTime(), range), true);

  assert.equal(resolveDateRange({ dateRangeMode: 'custom' }, now), null);
  assert.equal(resolveDateRange({ dateRangeMode: 'custom', dateRangeStart: '乱填' }, now), null);
});

test('秒级时间戳自动换算，未知时间不过滤', () => {
  assert.equal(toMs(1765000000), 1765000000000);
  assert.equal(toMs(1765000000000), 1765000000000);
  assert.equal(toMs(''), 0);
  const range = resolveDateRange({ dateRangeMode: 'last7' }, now);
  assert.equal(inDateRange(0, range), true);
  assert.equal(inDateRange(1765000000, range), inDateRange(1765000000000, range));
});

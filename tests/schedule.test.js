import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseClock,
  formatClock,
  schedulePlatforms,
  describeSchedule,
  createScheduleState,
  dueTriggers,
  markTriggers,
} from '../src/schedule.mjs';

const base = {
  scheduleEnabled: true,
  scheduleOnStartup: false,
  scheduleStartupMinutes: 5,
  scheduleOnInterval: false,
  scheduleIntervalHours: 6,
  scheduleOnDaily: false,
  scheduleDailyTime: '09:00',
  scheduleXhs: true,
  scheduleBili: true,
};

test('parseClock 只接受合法的 24 小时时间', () => {
  assert.deepEqual(parseClock('9:05'), { hours: 9, minutes: 5 });
  assert.deepEqual(parseClock('23:59'), { hours: 23, minutes: 59 });
  assert.equal(parseClock('24:00'), null);
  assert.equal(parseClock('09:60'), null);
  assert.equal(parseClock('abc'), null);
  assert.equal(formatClock(9, 5), '09:05');
});

test('启动后 N 分钟触发一次', () => {
  const settings = { ...base, scheduleOnStartup: true, scheduleStartupMinutes: 5 };
  const state = createScheduleState(0);
  assert.deepEqual(dueTriggers(settings, state, 4 * 60000), []);
  assert.deepEqual(dueTriggers(settings, state, 5 * 60000), ['startup']);
  markTriggers(settings, state, ['startup'], 5 * 60000);
  assert.deepEqual(dueTriggers(settings, state, 60 * 60000), []);
});

test('每隔 N 小时触发，首次立即可跑', () => {
  const settings = { ...base, scheduleOnInterval: true, scheduleIntervalHours: 2 };
  const state = createScheduleState(0);
  assert.deepEqual(dueTriggers(settings, state, 30 * 60000), ['interval']);
  markTriggers(settings, state, ['interval'], 30 * 60000);
  assert.deepEqual(dueTriggers(settings, state, 90 * 60000), []);
  assert.deepEqual(dueTriggers(settings, state, 150 * 60000), ['interval']);
});

test('每天指定时间触发，同一天只触发一次', () => {
  const settings = { ...base, scheduleOnDaily: true, scheduleDailyTime: '09:00' };
  const state = createScheduleState(0);
  const before = new Date(2026, 11, 14, 8, 59, 0).getTime();
  const after = new Date(2026, 11, 14, 9, 0, 30).getTime();
  assert.deepEqual(dueTriggers(settings, state, before), []);
  assert.deepEqual(dueTriggers(settings, state, after), ['daily']);
  markTriggers(settings, state, ['daily'], after);
  assert.deepEqual(dueTriggers(settings, state, after + 3600000), []);
  assert.deepEqual(dueTriggers(settings, state, new Date(2026, 11, 15, 9, 1, 0).getTime()), ['daily']);
});

test('关闭总开关、没选触发方式或没选平台时都不触发', () => {
  assert.deepEqual(
    dueTriggers({ ...base, scheduleEnabled: false, scheduleOnStartup: true }, createScheduleState(0), 1e12),
    [],
  );
  assert.deepEqual(dueTriggers({ ...base }, createScheduleState(0), 1e12), []);
  assert.deepEqual(
    dueTriggers(
      { ...base, scheduleOnStartup: true, scheduleXhs: false, scheduleBili: false },
      createScheduleState(0),
      1e12,
    ),
    [],
  );
});

test('describeSchedule 概括规则与同步平台', () => {
  assert.equal(describeSchedule({ ...base, scheduleEnabled: false }), '未开启');
  const text = describeSchedule({
    ...base,
    scheduleOnStartup: true,
    scheduleStartupMinutes: 3,
    scheduleOnDaily: true,
    scheduleDailyTime: '9:5',
    scheduleBili: false,
  });
  assert.match(text, /启动 Obsidian 后 3 分钟/);
  assert.match(text, /每天 09:05/);
  assert.match(text, /同步小红书/);
  assert.deepEqual(schedulePlatforms(base), ['xhs', 'bili']);
});

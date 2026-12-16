// 定时同步：三种触发方式（启动后 N 分钟 / 每隔 N 小时 / 每天指定时间）的纯函数实现，便于单测。
const MINUTE = 60000;
const HOUR = 3600000;

export const SCHEDULE_TRIGGER_LABEL = {
  startup: '启动后',
  interval: '每隔',
  daily: '每天',
};

/** "09:30" → {hours: 9, minutes: 30}；非法返回 null */
export function parseClock(text) {
  const matched = /^(\d{1,2}):(\d{1,2})$/.exec(String(text || '').trim());
  if (!matched) return null;
  const hours = Number(matched[1]);
  const minutes = Number(matched[2]);
  if (hours > 23 || minutes > 59) return null;
  return { hours, minutes };
}

export function formatClock(hours, minutes) {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** 当前开启的平台列表 */
export function schedulePlatforms(settings = {}) {
  const platforms = [];
  if (settings.scheduleXhs) platforms.push('xhs');
  if (settings.scheduleBili) platforms.push('bili');
  return platforms;
}

export function hasScheduleTrigger(settings = {}) {
  return Boolean(
    settings.scheduleOnStartup || settings.scheduleOnInterval || settings.scheduleOnDaily,
  );
}

/** 设置页展示用：完整描述当前生效的定时规则 */
export function describeSchedule(settings = {}) {
  if (!settings.scheduleEnabled) return '未开启';
  const parts = [];
  if (settings.scheduleOnStartup) parts.push(`启动 Obsidian 后 ${settings.scheduleStartupMinutes} 分钟`);
  if (settings.scheduleOnInterval) parts.push(`每隔 ${settings.scheduleIntervalHours} 小时`);
  if (settings.scheduleOnDaily) {
    const clock = parseClock(settings.scheduleDailyTime);
    parts.push(`每天 ${clock ? formatClock(clock.hours, clock.minutes) : settings.scheduleDailyTime}`);
  }
  if (parts.length === 0) return '已开启，但还没有选择任何触发方式';
  const platforms = schedulePlatforms(settings).map((item) => (item === 'xhs' ? '小红书' : 'B 站'));
  if (platforms.length === 0) return `${parts.join('；')}（未选择同步平台，不会运行）`;
  return `${parts.join('；')} · 同步${platforms.join(' + ')}`;
}

function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** 插件启动时调用一次，记录起点，用于「启动后 N 分钟」 */
export function createScheduleState(now = Date.now()) {
  return { startedAt: now, startupFired: false, lastIntervalAt: 0, lastDaily: '' };
}

/**
 * 计算这一轮到期的触发方式；同一轮最多返回一次运行（可能同时命中多个原因）。
 * @returns {string[]} 例如 ['startup'] 或 ['interval', 'daily']
 */
export function dueTriggers(settings = {}, state, now = Date.now()) {
  if (!settings.scheduleEnabled) return [];
  if (!hasScheduleTrigger(settings)) return [];
  if (schedulePlatforms(settings).length === 0) return [];
  const current = state || createScheduleState(now);
  const reasons = [];

  if (settings.scheduleOnStartup && !current.startupFired) {
    const waitMs = Math.max(0, Number(settings.scheduleStartupMinutes) || 0) * MINUTE;
    if (now - current.startedAt >= waitMs) reasons.push('startup');
  }

  if (settings.scheduleOnInterval) {
    const hours = Math.max(0, Number(settings.scheduleIntervalHours) || 0);
    if (hours > 0 && (!current.lastIntervalAt || now - current.lastIntervalAt >= hours * HOUR)) {
      reasons.push('interval');
    }
  }

  if (settings.scheduleOnDaily) {
    const clock = parseClock(settings.scheduleDailyTime);
    if (clock) {
      const date = new Date(now);
      const target = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        clock.hours,
        clock.minutes,
        0,
        0,
      ).getTime();
      if (now >= target && current.lastDaily !== dayKey(date)) reasons.push('daily');
    }
  }

  return reasons;
}

/** 运行后标记这些触发方式已消费，避免同一条件反复触发 */
export function markTriggers(settings = {}, state, triggers = [], now = Date.now()) {
  const current = state || createScheduleState(now);
  if (triggers.includes('startup')) current.startupFired = true;
  if (triggers.includes('interval')) current.lastIntervalAt = now;
  if (triggers.includes('daily')) current.lastDaily = dayKey(new Date(now));
  return current;
}

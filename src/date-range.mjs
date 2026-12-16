// 同步时间范围：把设置里的模式换算成毫秒区间，供小红书 / B 站同步统一过滤。
const DAY = 86400000;

export const DATE_RANGE_MODE_LABEL = {
  all: '全部时间',
  last7: '近 7 天',
  last30: '近 30 天',
  last90: '近 90 天',
  custom: '自定义区间',
};

const LAST_DAYS = { last7: 7, last30: 30, last90: 90 };

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function endOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

function parseDay(text) {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(text || '').trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDay(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** 秒级时间戳统一成毫秒，无效返回 0 */
export function toMs(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return num < 1e12 ? Math.round(num * 1000) : Math.round(num);
}

/**
 * 计算生效区间；返回 null 表示不过滤。
 * @param {{dateRangeMode?: string, dateRangeStart?: string, dateRangeEnd?: string}} settings
 * @param {Date} [now]
 * @returns {{startMs: number, endMs: number, label: string}|null}
 */
export function resolveDateRange(settings = {}, now = new Date()) {
  const mode = settings.dateRangeMode || 'all';
  if (mode === 'all') return null;

  const todayEnd = endOfDay(now).getTime();
  const days = LAST_DAYS[mode];
  if (days) {
    const start = startOfDay(now);
    start.setDate(start.getDate() - (days - 1));
    return {
      startMs: start.getTime(),
      endMs: todayEnd,
      label: `${formatDay(start)} ~ ${formatDay(now)}`,
    };
  }

  const startDay = parseDay(settings.dateRangeStart);
  const endDay = parseDay(settings.dateRangeEnd);
  if (!startDay && !endDay) return null;

  let startMs = startDay ? startDay.getTime() : 0;
  let endMs = endDay ? endOfDay(endDay).getTime() : todayEnd;
  if (startMs > endMs) {
    const swap = startMs;
    startMs = endMs;
    endMs = swap;
  }
  return {
    startMs,
    endMs,
    label: `${startDay ? formatDay(startDay) : '不限'} ~ ${endDay ? formatDay(endDay) : formatDay(now)}`,
  };
}

/**
 * 判断条目是否落在区间内。时间未知（0）时不过滤，避免误杀。
 */
export function inDateRange(timestamp, range) {
  if (!range) return true;
  const ms = toMs(timestamp);
  if (!ms) return true;
  return ms >= range.startMs && ms <= range.endMs;
}

export { DAY };

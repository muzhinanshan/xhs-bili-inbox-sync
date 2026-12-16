import { formatClock, parseClock } from './schedule.mjs';

export const DEFAULT_SETTINGS = {
  xhsCookie: '',
  biliCookie: '',

  rootDir: '内容同步',
  xhsDirName: '小红书',
  biliDirName: 'B站',

  dateRangeMode: 'all',
  dateRangeStart: '',
  dateRangeEnd: '',

  syncXhsBookmarks: true,
  syncXhsLikes: false,
  syncXhsPosts: true,
  syncXhsComments: false,
  xhsCommentLimit: 10,
  downloadXhsVideo: false,

  syncBiliFavorites: true,
  syncBiliToView: true,
  syncBiliSubtitle: false,
  biliFolderIds: [],
  biliFolderNone: false,
  xhsAlbumIds: [],
  xhsAlbumNone: false,

  xhsDelayMin: 2000,
  xhsDelayMax: 4000,
  biliDelayMin: 600,
  biliDelayMax: 1200,
  batchSize: 10,
  batchCooldownMin: 0,
  batchCooldownMax: 0,

  forceResync: false,
  detectUpdates: false,
  maxMediaMB: 20,
  reportEnabled: true,

  scheduleEnabled: false,
  scheduleOnStartup: false,
  scheduleStartupMinutes: 5,
  scheduleOnInterval: false,
  scheduleIntervalHours: 6,
  scheduleOnDaily: false,
  scheduleDailyTime: '09:00',
  scheduleXhs: true,
  scheduleBili: true,

  buyLinkLifetime: '',
  buyLinkBoost: '',
  buyLinkTrial: '',
};

function num(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function normalizeSettings(raw = {}) {
  const settings = { ...DEFAULT_SETTINGS, ...raw };
  for (const key of [
    'xhsDelayMin',
    'xhsDelayMax',
    'biliDelayMin',
    'biliDelayMax',
    'batchSize',
    'batchCooldownMin',
    'batchCooldownMax',
    'xhsCommentLimit',
    'maxMediaMB',
    'scheduleStartupMinutes',
    'scheduleIntervalHours',
  ]) {
    settings[key] = num(settings[key], DEFAULT_SETTINGS[key]);
  }
  for (const key of [
    'syncXhsBookmarks',
    'syncXhsLikes',
    'syncXhsPosts',
    'syncXhsComments',
    'downloadXhsVideo',
    'syncBiliFavorites',
    'syncBiliToView',
    'syncBiliSubtitle',
    'biliFolderNone',
    'xhsAlbumNone',
    'forceResync',
    'detectUpdates',
    'reportEnabled',
    'scheduleEnabled',
    'scheduleOnStartup',
    'scheduleOnInterval',
    'scheduleOnDaily',
    'scheduleXhs',
    'scheduleBili',
  ]) {
    settings[key] = Boolean(settings[key]);
  }
  if (!Array.isArray(settings.biliFolderIds)) {
    settings.biliFolderIds = String(settings.biliFolderIds || '')
      .split(/[,，\s]+/)
      .map((item) => Number(item))
      .filter((item) => Number.isFinite(item) && item > 0);
  }
  if (!Array.isArray(settings.xhsAlbumIds)) {
    settings.xhsAlbumIds = String(settings.xhsAlbumIds || '')
      .split(/[,，\s]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  settings.xhsAlbumIds = settings.xhsAlbumIds.map((item) => String(item)).filter(Boolean);
  settings.rootDir = String(settings.rootDir || DEFAULT_SETTINGS.rootDir).replace(/^\/+|\/+$/g, '');
  const validModes = ['all', 'last7', 'last30', 'last90', 'custom'];
  if (!validModes.includes(settings.dateRangeMode)) settings.dateRangeMode = 'all';
  settings.dateRangeStart = String(settings.dateRangeStart || '').slice(0, 10);
  settings.dateRangeEnd = String(settings.dateRangeEnd || '').slice(0, 10);
  for (const key of ['buyLinkLifetime', 'buyLinkBoost', 'buyLinkTrial']) {
    settings[key] = String(settings[key] || '').trim();
  }

  settings.maxMediaMB = Math.max(0, Math.min(1024, Math.round(settings.maxMediaMB)));
  settings.scheduleStartupMinutes = Math.max(0, Math.min(1440, Math.round(settings.scheduleStartupMinutes)));
  settings.scheduleIntervalHours = Math.max(0, Math.min(168, settings.scheduleIntervalHours));
  const clock = parseClock(settings.scheduleDailyTime);
  settings.scheduleDailyTime = clock ? formatClock(clock.hours, clock.minutes) : DEFAULT_SETTINGS.scheduleDailyTime;
  return settings;
}

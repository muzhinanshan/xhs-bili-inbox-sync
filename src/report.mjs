// 同步报告：每次同步结束落一份 Markdown，失败条目单独列出，方便下次只重试失败的。
import { joinPath, secondsToClock } from './util.mjs';

const PLATFORM_LABEL = { xhs: '小红书', bili: 'B 站' };

function pad(value) {
  return String(value).padStart(2, '0');
}

export function timestampLabel(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours(),
  )}${pad(date.getMinutes())}`;
}

export function reportFileName(date = new Date()) {
  return `同步报告 ${timestampLabel(date)}.md`;
}

export function logFileName(date = new Date()) {
  return `日志 ${timestampLabel(date)}.md`;
}

export function reportDir(rootDir) {
  return joinPath(rootDir || '内容同步', '_同步报告');
}

export function reportPath(rootDir, date = new Date()) {
  return joinPath(reportDir(rootDir), reportFileName(date));
}

export function logPath(rootDir, date = new Date()) {
  return joinPath(reportDir(rootDir), logFileName(date));
}

export function platformLabel(platform) {
  return PLATFORM_LABEL[platform] || platform || '未知平台';
}

function statsLine(stats) {
  return [
    `新增 ${stats.created ?? 0}`,
    `更新 ${stats.updated ?? 0}`,
    `跳过 ${stats.skipped ?? 0}`,
    `范围外 ${stats.filtered ?? 0}`,
    `失败 ${stats.failed ?? 0}`,
    `媒体 ${stats.media ?? 0}`,
  ].join(' / ');
}

/**
 * @param {{startedAt: Date, endedAt: Date, entries: Array<{platform: string, stats: object}>,
 *          failures?: Array<object>, quotaText?: string, trigger?: string}} input
 */
export function buildReport({
  startedAt,
  endedAt,
  entries = [],
  failures = [],
  quotaText = '',
  trigger = '',
}) {
  const end = endedAt || new Date();
  const start = startedAt || end;
  const elapsed = Math.max(0, Math.round((end.getTime() - start.getTime()) / 1000));
  const total = entries.reduce(
    (acc, entry) => {
      acc.created += entry.stats?.created ?? 0;
      acc.updated += entry.stats?.updated ?? 0;
      acc.skipped += entry.stats?.skipped ?? 0;
      acc.filtered += entry.stats?.filtered ?? 0;
      acc.failed += entry.stats?.failed ?? 0;
      return acc;
    },
    { created: 0, updated: 0, skipped: 0, filtered: 0, failed: 0 },
  );

  const lines = [
    '---',
    'type: sync-report',
    `syncedAt: "${end.toISOString()}"`,
    `platforms: [${entries.map((entry) => JSON.stringify(platformLabel(entry.platform))).join(', ')}]`,
    '---',
    '',
    `# 同步报告 ${timestampLabel(end)}`,
    '',
    `- 开始：${start.toLocaleString('zh-CN')}`,
    `- 结束：${end.toLocaleString('zh-CN')}`,
    `- 用时：${secondsToClock(elapsed)}`,
    `- 汇总：新增 ${total.created}，更新 ${total.updated}，跳过 ${total.skipped}，范围外 ${total.filtered}，失败 ${total.failed}`,
  ];
  if (quotaText) lines.push(`- 额度：${quotaText}`);
  if (trigger) lines.push(`- 触发：${trigger}`);
  lines.push(
    '',
    '## 分平台结果',
    '',
    '| 平台 | 新增 | 更新 | 跳过 | 范围外 | 失败 | 媒体 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  );

  if (entries.length === 0) lines.push('| 未执行 | 0 | 0 | 0 | 0 | 0 | 0 |');
  for (const entry of entries) {
    const stats = entry.stats || {};
    lines.push(
      `| ${platformLabel(entry.platform)} | ${stats.created ?? 0} | ${stats.updated ?? 0} | ${
        stats.skipped ?? 0
      } | ${stats.filtered ?? 0} | ${stats.failed ?? 0} | ${stats.media ?? 0} |`,
    );
  }

  lines.push('', '## 失败条目', '');
  if (failures.length === 0) {
    lines.push('无。');
  } else {
    lines.push('可在设置页点「只重试失败项」，或直接再点一次同步（已成功的不会重复入库）。', '');
    for (const item of failures) {
      const title = item.title ? `「${item.title}」` : '';
      lines.push(
        `- ${platformLabel(item.platform)} ${title}${item.id ? `（${item.id}）` : ''} · ${
          item.kind || 'api'
        } · ${item.message || '未知错误'}`,
      );
    }
  }

  lines.push('', '## 建议', '');
  if (total.failed > 0) {
    lines.push('- 先只重试失败项，避免把整轮同步再跑一遍。');
  }
  if (entries.some((entry) => (entry.stats?.filtered ?? 0) > 0)) {
    lines.push('- 有条目落在时间范围外，如需补全请调整「同步时间范围」。');
  }
  if (total.created === 0 && total.failed === 0) {
    lines.push('- 本轮没有新增，说明当前范围内都已同步完成。');
  }
  if (lines[lines.length - 1] === '') lines.pop();
  lines.push('');

  return lines.join('\n');
}

/** 导出日志用的 Markdown：原样保留运行日志，附当前关键配置，方便排查 */
export function buildLogExport({ logs = [], settings = {}, stats = null, exportedAt = new Date() }) {
  const lines = [
    '---',
    'type: sync-log',
    `exportedAt: "${exportedAt.toISOString()}"`,
    '---',
    '',
    `# 同步日志 ${timestampLabel(exportedAt)}`,
    '',
    '## 运行日志',
    '',
    '```text',
    ...(logs.length ? logs : ['暂无日志']),
    '```',
    '',
    '## 关键配置',
    '',
    `- 根目录：${settings.rootDir || ''}`,
    `- 时间范围：${settings.dateRangeMode || 'all'}`,
    `- 小红书：收藏 ${Boolean(settings.syncXhsBookmarks)} / 点赞 ${Boolean(
      settings.syncXhsLikes,
    )} / 我的发布 ${Boolean(settings.syncXhsPosts)}`,
    `- B 站：收藏夹 ${Boolean(settings.syncBiliFavorites)} / 稍后再看 ${Boolean(
      settings.syncBiliToView,
    )}`,
    `- 请求间隔：小红书 ${settings.xhsDelayMin}–${settings.xhsDelayMax}ms，B 站 ${settings.biliDelayMin}–${settings.biliDelayMax}ms`,
    `- 媒体上限：${settings.maxMediaMB || 0} MB`,
    `- 定时同步：${settings.scheduleEnabled ? '已开启' : '未开启'}`,
  ];
  if (stats) {
    lines.push('', '## 最近一次结果', '', `- ${statsLine(stats)}`);
  }
  lines.push('');
  return lines.join('\n');
}

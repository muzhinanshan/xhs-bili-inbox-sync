import test from 'node:test';
import assert from 'node:assert/strict';
import { reportPath, logPath, buildReport, buildLogExport } from '../src/report.mjs';

test('报告与日志都落在 _同步报告 子目录', () => {
  const date = new Date(2026, 11, 14, 9, 5);
  assert.equal(reportPath('内容同步', date), '内容同步/_同步报告/同步报告 2026-12-14 0905.md');
  assert.equal(logPath('内容同步', date), '内容同步/_同步报告/日志 2026-12-14 0905.md');
});

test('报告包含分平台结果、用时与失败条目', () => {
  const startedAt = new Date(2026, 11, 14, 9, 0, 0);
  const endedAt = new Date(2026, 11, 14, 9, 2, 30);
  const md = buildReport({
    startedAt,
    endedAt,
    entries: [
      { platform: 'xhs', stats: { created: 2, updated: 1, skipped: 3, filtered: 4, failed: 1, media: 5 } },
    ],
    failures: [{ platform: 'xhs', id: 'n1', title: '灵感卡片', kind: 'network', message: '请求超时' }],
    quotaText: '剩余 12 条',
    trigger: '定时同步（每天）',
  });

  assert.match(md, /type: sync-report/);
  assert.match(md, /用时：2:30/);
  assert.match(md, /新增 2，更新 1，跳过 3，范围外 4，失败 1/);
  assert.match(md, /\| 小红书 \| 2 \| 1 \| 3 \| 4 \| 1 \| 5 \|/);
  assert.match(md, /剩余 12 条/);
  assert.match(md, /定时同步（每天）/);
  assert.match(md, /灵感卡片/);
  assert.match(md, /network/);
  assert.match(md, /请求超时/);
});

test('没有失败时报告明确写「无」', () => {
  const md = buildReport({
    startedAt: new Date(2026, 11, 14, 9, 0, 0),
    endedAt: new Date(2026, 11, 14, 9, 0, 5),
    entries: [{ platform: 'bili', stats: { created: 1 } }],
    failures: [],
  });
  assert.match(md, /## 失败条目\n\n无。/);
});

test('导出日志包含运行日志与关键配置', () => {
  const md = buildLogExport({
    logs: ['[09:00:00] 开始同步小红书', '[09:00:05] 已写入 笔记.md'],
    settings: {
      rootDir: '内容同步',
      dateRangeMode: 'last30',
      syncXhsBookmarks: true,
      xhsDelayMin: 2000,
      xhsDelayMax: 4000,
      biliDelayMin: 600,
      biliDelayMax: 1200,
      maxMediaMB: 20,
      scheduleEnabled: true,
    },
    stats: { created: 1, updated: 0, skipped: 0, filtered: 0, failed: 0, media: 1 },
    exportedAt: new Date(2026, 11, 14, 9, 5),
  });
  assert.match(md, /type: sync-log/);
  assert.match(md, /开始同步小红书/);
  assert.match(md, /媒体上限：20 MB/);
  assert.match(md, /定时同步：已开启/);
});

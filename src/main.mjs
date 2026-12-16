import { Notice, Plugin, PluginSettingTab, Setting, requestUrl } from 'obsidian';
import QRCode from 'qrcode';
import { DEFAULT_SETTINGS, normalizeSettings } from './settings.mjs';
import { resolveDateRange, DATE_RANGE_MODE_LABEL } from './date-range.mjs';
import {
  LIFETIME_PLAN,
  TRIAL_PLAN,
  BOOST_PLAN,
  UPGRADE_HINT,
  EXTRA_BATCH,
  QuotaExceededError,
  createQuotaGuard,
  describeQuota,
  normalizeUsage,
  normalizeBuyLink,
  redeemLicense,
} from './quota.mjs';
import { XhsClient } from './xhs-client.mjs';
import { BiliClient } from './bili-client.mjs';
import { syncXhs, syncBili, CancelledError } from './sync.mjs';
import { joinPath, sleep } from './util.mjs';
import { classifyError, describeError, backoffSeconds, BACKOFF_SECONDS } from './errors.mjs';
import { reportDir, reportPath, logPath, buildReport, buildLogExport } from './report.mjs';
import {
  createScheduleState,
  dueTriggers,
  markTriggers,
  schedulePlatforms,
  describeSchedule,
  parseClock,
  formatClock,
  SCHEDULE_TRIGGER_LABEL,
} from './schedule.mjs';

const PLUGIN_LABEL = '小红书 · B站 同步助手';

async function httpRequest({ url, method = 'GET', headers = {}, body }) {
  return requestUrl({ url, method, headers, body, throw: false });
}

function createVaultPort(app) {
  const adapter = app.vault.adapter;
  async function mkdirp(dir) {
    if (!dir) return;
    const segments = dir.split('/');
    let current = '';
    for (const segment of segments) {
      current = current ? `${current}/${segment}` : segment;
      if (!(await adapter.exists(current))) {
        try {
          await adapter.mkdir(current);
        } catch (error) {
          if (!(await adapter.exists(current))) throw error;
        }
      }
    }
  }
  return {
    exists: (path) => adapter.exists(path),
    mkdirp,
    writeText: (path, text) => adapter.write(path, text),
    remove: async (path) => {
      if (typeof adapter.remove === 'function') await adapter.remove(path);
    },
    writeBinary: async (path, data) => {
      let buffer = data;
      if (ArrayBuffer.isView(data)) {
        buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
      }
      await adapter.writeBinary(path, buffer);
    },
  };
}

export default class XhsBiliSyncPlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.logs = [];
    this.running = false;
    this.cancelled = false;
    this.currentStats = null;
    this.folderCache = { xhs: null, bili: null };
    this.folderLoading = { xhs: false, bili: false };
    this.lastReportPath = '';
    this.scheduleState = createScheduleState(Date.now());
    this.statusBar = this.addStatusBarItem();
    this.statusBar.setText(PLUGIN_LABEL);
    this.addRibbonIcon('refresh-cw', `同步小红书 / B站`, () => {
      if (this.running) this.stopSync();
      else this.runSync(['xhs', 'bili']);
    });

    this.addCommand({ id: 'sync-xhs', name: '同步小红书（收藏 / 点赞 / 我的发布）', callback: () => this.runSync(['xhs']) });
    this.addCommand({ id: 'sync-bili', name: '同步 B 站（收藏夹 / 稍后再看）', callback: () => this.runSync(['bili']) });
    this.addCommand({ id: 'sync-all', name: '同步全部来源', callback: () => this.runSync(['xhs', 'bili']) });
    this.addCommand({ id: 'stop-sync', name: '停止同步', callback: () => this.stopSync() });
    this.addCommand({ id: 'check-login', name: '检测账号登录状态', callback: () => this.checkLogin(true) });
    this.addCommand({ id: 'retry-failed', name: '只重试失败的条目', callback: () => this.runSync(['xhs', 'bili'], { retryOnly: true }) });
    this.addCommand({ id: 'export-log', name: '导出同步日志', callback: () => this.exportLog() });

    this.setupScheduler();
    this.addSettingTab(new SyncSettingTab(this.app, this));
  }

  onunload() {
    this.cancelled = true;
    if (this.scheduleTimer) clearInterval(this.scheduleTimer);
    if (this.scheduleStartupTimer) clearTimeout(this.scheduleStartupTimer);
  }

  async loadSettings() {
    const data = await this.loadData();
    this.settings = normalizeSettings(data?.settings ?? data ?? {});
    this.syncState = data?.syncState ?? { xhs: {}, bili: {} };
    // 存量已同步记录不计入试用额度：首次升级时 used 从 0 开始计
    this.usage = normalizeUsage(data?.usage);
    this.failures = Array.isArray(data?.failures) ? data.failures : [];
  }

  async saveSettings() {
    await this.saveData({
      settings: this.settings,
      syncState: this.syncState,
      usage: this.usage,
      failures: this.failures || [],
    });
  }

  log(message) {
    const line = `[${new Date().toLocaleTimeString()}] ${message}`;
    this.logs.push(line);
    if (this.logs.length > 200) this.logs.shift();
    if (this.logEl) this.logEl.setText(this.logs.join('\n'));
  }

  onProgress(platform, stats) {
    const label = platform === 'xhs' ? '小红书' : 'B站';
    this.currentStats = { ...stats, platform: label };
    this.statusBar.setText(
      `${label} 新增 ${stats.created} / 更新 ${stats.updated ?? 0} / 跳过 ${stats.skipped} / 范围外 ${stats.filtered ?? 0} / 失败 ${stats.failed}`,
    );
    if (stats.message) this.log(`${label}：${stats.message}`);
  }

  stopSync() {
    if (!this.running) {
      new Notice('当前没有正在运行的同步任务');
      return;
    }
    this.cancelled = true;
    this.statusBar.setText('正在停止同步…');
    new Notice('正在停止，当前限速等待会立刻中断');
    this.log('用户请求停止同步');
    if (this.settingTab) this.settingTab.display();
  }

  xhsClient() {
    return new XhsClient({ cookie: this.settings.xhsCookie, request: httpRequest });
  }

  biliClient() {
    return new BiliClient({ cookie: this.settings.biliCookie, request: httpRequest });
  }

  async checkLogin(verbose = false) {
    const lines = [];
    if (this.settings.xhsCookie) {
      try {
        const account = await this.xhsClient().getSelfInfo();
        lines.push(`小红书：${account.nickname}`);
      } catch (error) {
        lines.push(`小红书：检测失败（${error.message}）`);
      }
    } else {
      lines.push('小红书：未填写 Cookie');
    }
    if (this.settings.biliCookie) {
      try {
        const account = await this.biliClient().getAccount({ force: true });
        lines.push(`B 站：${account.isLogin ? account.uname : '未登录（Cookie 无效）'}`);
      } catch (error) {
        lines.push(`B 站：检测失败（${error.message}）`);
      }
    } else {
      lines.push('B 站：未填写 Cookie');
    }
    const text = lines.join('\n');
    if (verbose) new Notice(text, 8000);
    this.log(text.replace(/\n/g, '；'));
    return text;
  }

  /** 每分钟检查一次定时触发；启动后 30 秒先检查一次，覆盖「启动后 0 分钟」 */
  setupScheduler() {
    const tick = () => {
      this.checkSchedule();
    };
    const interval = setInterval(tick, 60 * 1000);
    const startup = setTimeout(tick, 30 * 1000);
    if (typeof this.registerInterval === 'function') {
      this.registerInterval(interval);
      this.registerInterval(startup);
    } else {
      this.scheduleTimer = interval;
      this.scheduleStartupTimer = startup;
      if (typeof interval.unref === 'function') interval.unref();
      if (typeof startup.unref === 'function') startup.unref();
    }
  }

  async checkSchedule() {
    if (!this.settings?.scheduleEnabled) return;
    if (this.running) return;
    const now = Date.now();
    const triggers = dueTriggers(this.settings, this.scheduleState, now);
    if (triggers.length === 0) return;
    const platforms = schedulePlatforms(this.settings);
    if (platforms.length === 0) return;
    markTriggers(this.settings, this.scheduleState, triggers, now);
    const reason = triggers.map((item) => SCHEDULE_TRIGGER_LABEL[item] || item).join(' + ');
    this.log(`定时同步触发（${reason}）`);
    await this.runSync(platforms, { scheduled: true, reason });
  }

  async runSync(platforms = [], options = {}) {
    const { retryOnly = false, scheduled = false, reason = '' } = options;
    const notify = (message, timeout = 8000) => {
      if (scheduled) {
        this.log(`[定时] ${String(message).replace(/\n/g, ' ')}`);
        this.statusBar.setText(`定时同步：${String(message).split('\n')[0].slice(0, 48)}`);
      } else {
        new Notice(message, timeout);
      }
    };

    if (this.running) {
      notify('已有同步任务在运行，可在设置页点「停止同步」后再开始');
      return;
    }

    const requested = (platforms || []).filter(Boolean);
    const targets = [];
    const onlyIds = {};
    if (retryOnly) {
      for (const platform of requested) {
        const ids = (this.failures || [])
          .filter((item) => item && item.platform === platform && item.id)
          .map((item) => item.id);
        if (ids.length) {
          onlyIds[platform] = new Set(ids);
          targets.push(platform);
        }
      }
      if (targets.length === 0) {
        notify('没有待重试的失败项');
        return;
      }
    } else {
      targets.push(...requested);
    }

    const active = [];
    for (const platform of targets) {
      if (platform === 'xhs' && !this.settings.xhsCookie) {
        notify('请先在插件设置里填写小红书 Cookie');
        continue;
      }
      if (platform === 'bili' && !this.settings.biliCookie) {
        notify('请先在插件设置里填写 B 站 Cookie（SESSDATA）');
        continue;
      }
      active.push(platform);
    }
    if (active.length === 0) return;

    this.running = true;
    this.cancelled = false;
    this.currentStats = null;
    if (this.settingTab) this.settingTab.display();

    const startedAt = new Date();
    const entries = [];
    const failures = [];
    const vault = createVaultPort(this.app);

    const quota = createQuotaGuard({ usage: this.usage, persist: () => this.saveSettings() });
    if (!quota.unlimited && quota.remaining <= 0) {
      this.running = false;
      notify(
        `免费试用额度已用完（已累计入库 ${this.usage.used} 条）。\n${UPGRADE_HINT}：¥9.9 永久买断，或 ¥5 加 ${EXTRA_BATCH} 条。\n在设置页输入授权码即可继续。`,
        12000,
      );
      if (this.settingTab) this.settingTab.display();
      return;
    }

    const makeContext = (platform, client) => ({
      settings: this.settings,
      state: this.syncState,
      vault,
      client,
      quota,
      request: httpRequest,
      log: (message) => this.log(message),
      onProgress: (stats) => this.onProgress(platform, stats),
      isCancelled: () => this.cancelled,
      force: this.settings.forceResync,
      failures,
      onlyIds: onlyIds[platform],
    });

    try {
      for (const platform of active) {
        if (this.cancelled) throw new CancelledError();
        const label = platform === 'xhs' ? '小红书' : 'B站';
        this.log(`开始同步${label}${retryOnly ? '（仅失败项）' : ''}`);
        const stats = await this.runPlatform(
          platform,
          makeContext(platform, platform === 'xhs' ? this.xhsClient() : this.biliClient()),
          notify,
        );
        entries.push({ platform, stats });
        this.lastStats = stats;
        notify(
          `${label}同步完成：新增 ${stats.created}，更新 ${stats.updated ?? 0}，跳过 ${stats.skipped}，范围外 ${stats.filtered}，失败 ${stats.failed}`,
          8000,
        );
        if (platform === 'xhs' && active.includes('bili')) await sleep(800);
      }
    } catch (error) {
      if (error instanceof CancelledError || error.name === 'CancelledError') {
        const done = this.currentStats?.created ?? 0;
        const message = `已停止，已完成 ${done} 条（可直接再次同步，从断点继续）`;
        this.statusBar.setText(`已停止，已完成 ${done} 条`);
        this.log(`同步已停止，已完成 ${done} 条`);
        notify(message, 8000);
      } else if (error instanceof QuotaExceededError || error.name === 'QuotaExceededError') {
        const done = this.currentStats?.created ?? 0;
        this.statusBar.setText('试用额度已用完');
        this.log('试用额度已用完，同步停止');
        notify(
          `免费试用额度已用完，本次已入库 ${done} 条。\n${UPGRADE_HINT}：设置页输入 ¥9.9 永久授权码，或 ¥5 加油包。`,
          12000,
        );
      } else {
        const text = describeError(error);
        this.statusBar.setText('同步失败，详见同步报告');
        this.log(`同步失败：${text}`);
        notify(`同步失败：${text}`, 12000);
      }
    } finally {
      this.running = false;
      this.currentStats = null;
      this.statusBar.setText(`${PLUGIN_LABEL} · 就绪`);
      if (entries.length > 0) {
        await this.writeReport(vault, {
          startedAt,
          endedAt: new Date(),
          entries,
          failures,
          trigger: reason,
          scheduled,
        });
        await this.consolidateFailures(vault, failures, active);
      }
      await this.saveSettings();
      if (this.settingTab) this.settingTab.display();
    }
  }

  /** 单个平台同步：遇到限流/安全验证按 60 / 180 / 540 秒退避重试，进度与已写文件都保留 */
  async runPlatform(platform, ctx, notify) {
    const label = platform === 'xhs' ? '小红书' : 'B站';
    for (let attempt = 0; ; attempt += 1) {
      try {
        return platform === 'xhs' ? await syncXhs(ctx) : await syncBili(ctx);
      } catch (error) {
        const kind = classifyError(error);
        if (kind !== 'ratelimit' && kind !== 'captcha') throw error;
        if (attempt >= BACKOFF_SECONDS.length) throw error;
        const wait = backoffSeconds(attempt);
        this.log(
          `${label}触发${kind === 'captcha' ? '安全验证' : '限流'}，${wait} 秒后自动重试（第 ${attempt + 1} 次）`,
        );
        this.statusBar.setText(`${label}触发风控，${wait} 秒后自动重试`);
        notify(`${label}触发平台风控，${wait} 秒后自动重试（进度已保留）`, 8000);
        await this.waitCancellable(wait * 1000);
      }
    }
  }

  /** 可取消等待：停止按钮在退避期间也能立刻生效 */
  async waitCancellable(ms) {
    let left = Math.max(0, Number(ms) || 0);
    while (left > 0) {
      if (this.cancelled) throw new CancelledError();
      const chunk = Math.min(500, left);
      await sleep(chunk);
      left -= chunk;
    }
    if (this.cancelled) throw new CancelledError();
  }

  async writeReport(vault, { startedAt, endedAt, entries, failures, trigger, scheduled }) {
    if (!this.settings.reportEnabled) return '';
    const path = reportPath(this.settings.rootDir, endedAt);
    try {
      await vault.mkdirp(reportDir(this.settings.rootDir));
      await vault.writeText(
        path,
        buildReport({
          startedAt,
          endedAt,
          entries,
          failures,
          quotaText: describeQuota(this.usage),
          trigger: scheduled ? `定时同步（${trigger}）` : trigger,
        }),
      );
      this.lastReportPath = path;
      this.log(`同步报告已写入 ${path}`);
      return path;
    } catch (error) {
      this.log(`同步报告写入失败：${error.message}`);
      return '';
    }
  }

  /** 合并失败记录：已成功的移除，新失败覆盖旧记录 */
  async consolidateFailures(vault, newFailures, platforms) {
    const previous = Array.isArray(this.failures) ? this.failures : [];
    const kept = [];
    for (const item of previous) {
      if (!platforms.includes(item.platform)) {
        kept.push(item);
        continue;
      }
      const record = this.syncState?.[item.platform]?.[item.id];
      if (record?.path && (await vault.exists(record.path))) continue;
      if (newFailures.some((fresh) => fresh.platform === item.platform && fresh.id === item.id)) continue;
      kept.push(item);
    }
    const map = new Map();
    for (const item of [...kept, ...newFailures]) map.set(`${item.platform}:${item.id}`, item);
    this.failures = [...map.values()].slice(-200);
  }

  async exportLog() {
    const vault = createVaultPort(this.app);
    const now = new Date();
    const path = logPath(this.settings.rootDir, now);
    try {
      await vault.mkdirp(reportDir(this.settings.rootDir));
      await vault.writeText(
        path,
        buildLogExport({ logs: this.logs, settings: this.settings, stats: this.lastStats, exportedAt: now }),
      );
      this.log(`日志已导出 ${path}`);
      new Notice(`日志已导出到 ${path}`, 8000);
      if (this.settingTab) this.settingTab.display();
    } catch (error) {
      new Notice(`日志导出失败：${error.message}`, 8000);
    }
  }
}

class SyncSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    plugin.settingTab = this;
  }

  display() {
    const { containerEl } = this;
    this.stopQrPolling();
    containerEl.empty();
    containerEl.createEl('h2', { text: PLUGIN_LABEL });

    this.renderAccountSection(containerEl);
    this.renderQrSection(containerEl);
    this.renderLicenseSection(containerEl);
    this.renderScopeSection(containerEl);
    this.renderFolderSection(containerEl);
    this.renderOutputSection(containerEl);
    this.renderDateRangeSection(containerEl);
    this.renderPacingSection(containerEl);
    this.renderScheduleSection(containerEl);
    this.renderWorkbench(containerEl);
  }

  hide() {
    this.stopQrPolling();
  }

  stopQrPolling() {
    if (this.qrTimer) {
      clearInterval(this.qrTimer);
      this.qrTimer = null;
    }
  }

  renderQrSection(containerEl) {
    containerEl.createEl('h4', { text: '扫码登录小红书（推荐）' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '点「生成二维码」后用手机小红书 App 扫码确认，成功后会自动写入上面的 Cookie 输入框。二维码 3 分钟内有效。',
    });

    new Setting(containerEl)
      .setName('二维码登录')
      .setDesc('登录态只保存在本机；扫码失败时仍可手动粘贴 Cookie')
      .addButton((button) =>
        button
          .setButtonText('生成二维码')
          .setCta()
          .onClick(async () => {
            await this.startQrLogin(button);
          }),
      );

    this.qrBoxEl = containerEl.createDiv({ cls: 'xhs-bili-qr-box' });
    this.qrImgEl = this.qrBoxEl.createEl('img', { cls: 'xhs-bili-qr-image' });
    this.qrStatusEl = this.qrBoxEl.createEl('div', { cls: 'xhs-bili-qr-status' });
    this.qrBoxEl.style.display = 'none';
  }

  async startQrLogin(button) {
    this.stopQrPolling();
    const client = this.plugin.xhsClient();
    this.qrBoxEl.style.display = 'block';
    this.qrImgEl.removeAttribute('src');
    this.qrStatusEl.setText('正在生成二维码…');
    button.setDisabled(true);

    let qr;
    try {
      qr = await client.createQrLogin();
    } catch (error) {
      this.qrStatusEl.setText(`生成失败：${error.message}（可改用手动 Cookie）`);
      button.setDisabled(false);
      return;
    }

    button.setDisabled(false);
    button.setButtonText('刷新二维码');
    if (this.plugin.settings.xhsCookie !== client.cookie) {
      this.plugin.settings.xhsCookie = client.cookie;
      await this.plugin.saveSettings();
    }

    try {
      const dataUrl = await QRCode.toDataURL(qr.url, { width: 220, margin: 1 });
      this.qrImgEl.src = dataUrl;
    } catch (error) {
      this.qrStatusEl.setText(`二维码绘制失败：${error.message}`);
      return;
    }

    const deadline = Date.now() + (qr.expiresIn || 180) * 1000;
    this.qrStatusEl.setText('待扫码');
    this.qrTimer = setInterval(async () => {
      if (Date.now() > deadline) {
        this.stopQrPolling();
        this.qrStatusEl.setText('二维码已过期，请点击「刷新二维码」');
        return;
      }
      try {
        const result = await client.queryQrLogin(qr.qrId, qr.code);
        if (result.status === 'waiting') {
          this.qrStatusEl.setText('待扫码');
          return;
        }
        if (result.status === 'scanned') {
          this.qrStatusEl.setText('已扫码，请在手机上点「确认登录」');
          return;
        }
        if (result.status === 'expired') {
          this.stopQrPolling();
          this.qrStatusEl.setText('二维码已过期，请点击「刷新二维码」');
          return;
        }
        if (result.status === 'confirmed') {
          this.stopQrPolling();
          this.qrStatusEl.setText('已确认，正在保存登录态…');
          const account = await client.getSelfInfo();
          this.plugin.settings.xhsCookie = result.cookie || client.cookie;
          await this.plugin.saveSettings();
          this.qrStatusEl.setText(`登录成功：${account.nickname || account.userId || '小红书账号'}`);
          new Notice(`小红书扫码登录成功：${account.nickname || '已登录'}`, 6000);
          this.plugin.log('小红书扫码登录成功');
          setTimeout(() => this.display(), 1500);
        }
      } catch (error) {
        this.stopQrPolling();
        this.qrStatusEl.setText(`轮询失败：${error.message}（可改用手动 Cookie）`);
      }
    }, 2000);
  }

  renderAccountSection(containerEl) {
    containerEl.createEl('h3', { text: '账号与登录' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '登录信息只保存在本机插件数据里，不会上传到任何服务器。Cookie 可在浏览器登录后从开发者工具的 Network 面板复制。',
    });

    new Setting(containerEl)
      .setName('小红书 Cookie')
      .setDesc('需要包含 a1 与 web_session，直接整段粘贴即可')
      .addTextArea((text) => {
        text.inputEl.rows = 4;
        text
          .setPlaceholder('a1=...; web_session=...; webId=...')
          .setValue(this.plugin.settings.xhsCookie)
          .onChange(async (value) => {
            this.plugin.settings.xhsCookie = value.trim();
            await this.plugin.saveSettings();
          });
      })
      .addButton((button) =>
        button.setButtonText('检测登录').onClick(async () => {
          const result = await this.plugin.checkLogin(false);
          new Notice(result, 8000);
          this.display();
        }),
      );

    new Setting(containerEl)
      .setName('B 站 Cookie')
      .setDesc('至少需要 SESSDATA，建议整段粘贴（含 bili_jct、DedeUserID）')
      .addTextArea((text) => {
        text.inputEl.rows = 4;
        text
          .setPlaceholder('SESSDATA=...; bili_jct=...; DedeUserID=...')
          .setValue(this.plugin.settings.biliCookie)
          .onChange(async (value) => {
            this.plugin.settings.biliCookie = value.trim();
            await this.plugin.saveSettings();
          });
      })
      .addButton((button) =>
        button.setButtonText('检测登录').onClick(async () => {
          const result = await this.plugin.checkLogin(false);
          new Notice(result, 8000);
          this.display();
        }),
      );
  }

  renderLicenseSection(containerEl) {
    const settings = this.plugin.settings;
    const usage = this.plugin.usage;
    containerEl.createEl('h3', { text: '购买与授权' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: `免费试用 ${TRIAL_PLAN.detail}。额度按累计成功入库的新笔记计算（小红书 + B 站合计），重复跳过、时间范围外、失败的都不占额度。`,
    });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: `当前额度：${describeQuota(usage)}`,
    });

    const hero = containerEl.createDiv({ cls: 'xhs-bili-plan-hero' });
    const heroText = hero.createDiv({ cls: 'xhs-bili-plan-hero-text' });
    const titleRow = heroText.createDiv({ cls: 'xhs-bili-plan-title-row' });
    titleRow.createSpan({ cls: 'xhs-bili-plan-badge', text: LIFETIME_PLAN.badge });
    titleRow.createSpan({ cls: 'xhs-bili-plan-title', text: LIFETIME_PLAN.title });
    heroText.createDiv({ cls: 'xhs-bili-plan-detail', text: LIFETIME_PLAN.detail });
    const heroPrice = hero.createDiv({ cls: 'xhs-bili-plan-hero-price' });
    const priceRow = heroPrice.createDiv({ cls: 'xhs-bili-plan-price-row' });
    priceRow.createEl('s', { cls: 'xhs-bili-plan-original', text: LIFETIME_PLAN.originalLabel });
    priceRow.createSpan({ cls: 'xhs-bili-plan-price', text: LIFETIME_PLAN.price });
    heroPrice.createDiv({ cls: 'xhs-bili-plan-price-label', text: LIFETIME_PLAN.priceLabel });
    const heroButton = heroPrice.createEl('button', { cls: 'mod-cta', text: '去购买' });
    heroButton.onclick = () => this.openBuyLink(LIFETIME_PLAN);

    const miniRow = containerEl.createDiv({ cls: 'xhs-bili-plan-mini-row' });
    for (const plan of [TRIAL_PLAN, BOOST_PLAN]) {
      const card = miniRow.createDiv({ cls: 'xhs-bili-plan-mini' });
      card.createDiv({ cls: 'xhs-bili-plan-mini-title', text: `${plan.title} · ${plan.price}` });
      card.createDiv({ cls: 'xhs-bili-plan-mini-detail', text: plan.detail });
      const button = card.createEl('button', { text: plan.id === 'trial' ? '了解详情' : '去购买' });
      button.onclick = () => this.openBuyLink(plan);
    }

    containerEl.createEl('h4', { text: '购买' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '在商品页完成付款后由卖家人工发码；本插件不做支付校验，也不会自动发码。',
    });

    const buySetting = (name, desc, key) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addText((text) =>
          text
            .setPlaceholder('https://...')
            .setValue(settings[key])
            .onChange(async (value) => {
              settings[key] = value.trim();
              await this.plugin.saveSettings();
            }),
        )
        .addButton((button) =>
          button.setButtonText('去购买').onClick(() => {
            const url = normalizeBuyLink(settings[key]);
            if (!url) {
              new Notice('购买链接未配置');
              return;
            }
            window.open(url, '_blank');
          }),
        );

    buySetting('永久买断商品页', '购买链接，填小红书个人商品页、闲鱼或爱发电都可以；未配置时点「去购买」只提示未配置', 'buyLinkLifetime');
    buySetting('加油包商品页', '同上', 'buyLinkBoost');

    containerEl.createEl('h4', { text: '输入授权码' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '永久码与 +100 条码都支持；校验在本机完成，不需要联网。',
    });

    let code = '';
    new Setting(containerEl)
      .setName('授权码')
      .setDesc('例如 XHS-L-XXXXXXXX-XXXXXXXX')
      .addText((text) =>
        text.setPlaceholder('XHS-...').onChange((value) => {
          code = value;
        }),
      )
      .addButton((button) =>
        button
          .setButtonText('验证并激活')
          .setCta()
          .onClick(async () => {
            const result = redeemLicense(this.plugin.usage, code);
            if (!result.ok) {
              const reasons = {
                format: '授权码格式不对，请检查是否复制完整',
                checksum: '授权码校验失败，可能抄错，或不是本插件的授权码',
                used: '这个授权码已经在本机激活过了',
              };
              new Notice(reasons[result.reason] || '授权码无效', 8000);
              return;
            }
            this.plugin.usage = result.usage;
            await this.plugin.saveSettings();
            new Notice(
              result.type === 'lifetime' ? '已激活：永久不限量' : `已激活：额度 +${EXTRA_BATCH} 条`,
              6000,
            );
            this.plugin.log(
              result.type === 'lifetime' ? '授权码激活：永久不限量' : `授权码激活：+${EXTRA_BATCH} 条`,
            );
            this.display();
          }),
      );

    containerEl.createEl('h4', { text: '卖家配置' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '只需填写商品页链接；留空时点「去购买」会提示「购买链接未配置」，不会跳到空地址。',
    });

    const textSetting = (name, desc, key, placeholder) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addText((text) =>
          text
            .setPlaceholder(placeholder)
            .setValue(settings[key])
            .onChange(async (value) => {
              settings[key] = value.trim();
              await this.plugin.saveSettings();
            }),
        );

    textSetting('试用说明链接', '可选，免费档的「了解详情」指向这里', 'buyLinkTrial', 'https://...');
  }

  openBuyLink(plan) {
    const url = normalizeBuyLink(this.plugin.settings[plan.linkKey]);
    if (!url) {
      new Notice('购买链接未配置');
      return;
    }
    window.open(url, '_blank');
  }

  renderScopeSection(containerEl) {
    containerEl.createEl('h3', { text: '同步范围' });

    const toggle = (name, desc, key) =>
      new Setting(containerEl).setName(name).setDesc(desc).addToggle((component) =>
        component.setValue(this.plugin.settings[key]).onChange(async (value) => {
          this.plugin.settings[key] = value;
          await this.plugin.saveSettings();
        }),
      );

    toggle('小红书 · 收藏', '同步收藏过的笔记', 'syncXhsBookmarks');
    toggle('小红书 · 点赞', '同步点赞过的笔记（通常数量很大）', 'syncXhsLikes');
    toggle('小红书 · 我的发布', '同步自己发布的笔记', 'syncXhsPosts');
    toggle('小红书 · 评论', '把前若干条评论写进笔记末尾的折叠块', 'syncXhsComments');
    toggle('小红书 · 下载视频', '视频保存到本地媒体目录（会明显变慢、占空间）', 'downloadXhsVideo');
    toggle('B 站 · 收藏夹', '同步收藏夹内的视频', 'syncBiliFavorites');
    toggle('B 站 · 稍后再看', '同步稍后再看列表', 'syncBiliToView');
    toggle('B 站 · CC 字幕', '把视频字幕抓取后写入笔记（无字幕则跳过）', 'syncBiliSubtitle');

    new Setting(containerEl)
      .setName('B 站收藏夹 ID 白名单')
      .setDesc('留空表示同步全部收藏夹；多个 ID 用逗号分隔')
      .addText((text) =>
        text
          .setPlaceholder('例如 1234567, 7654321')
          .setValue(this.plugin.settings.biliFolderIds.join(', '))
          .onChange(async (value) => {
            this.plugin.settings.biliFolderIds = value
              .split(/[,，\s]+/)
              .map((item) => Number(item))
              .filter((item) => Number.isFinite(item) && item > 0);
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('每条笔记最多同步的评论数')
      .setDesc('仅在开启评论同步时生效')
      .addSlider((slider) =>
        slider
          .setLimits(0, 30, 1)
          .setValue(this.plugin.settings.xhsCommentLimit)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.xhsCommentLimit = value;
            await this.plugin.saveSettings();
          }),
      );
  }

  renderFolderSection(containerEl) {
    containerEl.createEl('h3', { text: '收藏夹 / 专辑筛选' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '只同步勾选的收藏夹；一项都不勾表示同步全部。勾选结果会保存，下次同步继续生效。',
    });

    this.renderFolderBlock(containerEl, {
      cacheKey: 'xhs',
      settingKey: 'xhsAlbumIds',
      noneKey: 'xhsAlbumNone',
      title: '小红书收藏专辑',
      emptyHint: '账号下没有收藏专辑，将同步全部收藏',
      errorHint: (message) => `专辑列表获取失败（${message}），将回退为同步全部收藏`,
      load: async () => {
        const client = this.plugin.xhsClient();
        const account = await client.getSelfInfo();
        const boards = await client.listBoards(account.userId);
        return boards.map((board) => ({ id: board.id, name: board.name, count: board.total }));
      },
    });

    this.renderFolderBlock(containerEl, {
      cacheKey: 'bili',
      settingKey: 'biliFolderIds',
      noneKey: 'biliFolderNone',
      title: 'B 站收藏夹',
      emptyHint: '账号下没有收藏夹，将跳过收藏夹同步',
      errorHint: (message) => `收藏夹获取失败（${message}），将回退为同步全部收藏夹`,
      load: async () => {
        const client = this.plugin.biliClient();
        const account = await client.getAccount({ force: true });
        if (!account.isLogin) throw new Error('B 站未登录');
        const folders = await client.listFavFolders(account.mid);
        return folders.map((folder) => ({ id: folder.id, name: folder.title, count: folder.mediaCount }));
      },
    });
  }

  renderFolderBlock(containerEl, options) {
    const setting = new Setting(containerEl).setName(options.title);
    const box = containerEl.createDiv({ cls: 'xhs-bili-folder-box' });
    const cache = this.plugin.folderCache[options.cacheKey];

    if (this.plugin.folderLoading[options.cacheKey]) {
      setting.setDesc('正在读取…');
      box.createDiv({ cls: 'xhs-bili-folder-hint', text: '正在读取收藏夹列表…' });
      return;
    }
    if (!cache) {
      setting.setDesc('尚未加载').addButton((button) =>
        button.setButtonText('加载列表').onClick(() => this.loadFolder(options)),
      );
      box.createDiv({ cls: 'xhs-bili-folder-hint', text: '点「加载列表」拉取收藏夹与数量' });
      return;
    }
    if (cache.error) {
      setting.setDesc('读取失败').addButton((button) =>
        button.setButtonText('重试').onClick(() => this.loadFolder(options)),
      );
      box.createDiv({ cls: 'xhs-bili-folder-hint', text: options.errorHint(cache.error) });
      return;
    }
    if (cache.items.length === 0) {
      setting.setDesc('空').addButton((button) =>
        button.setButtonText('刷新').onClick(() => this.loadFolder(options)),
      );
      box.createDiv({ cls: 'xhs-bili-folder-hint', text: options.emptyHint });
      return;
    }

    const selectedIds = this.plugin.settings[options.settingKey] || [];
    const isNone = Boolean(this.plugin.settings[options.noneKey]);
    const desc = isNone
      ? `已全部排除（不同步任何收藏夹）`
      : selectedIds.length
        ? `已选 ${selectedIds.length} / ${cache.items.length} 个`
        : `全部 ${cache.items.length} 个（未勾选任何一项 = 全部）`;
    setting
      .setDesc(desc)
      .addButton((button) =>
        button.setButtonText('全选').onClick(async () => {
          this.plugin.settings[options.settingKey] = [];
          this.plugin.settings[options.noneKey] = false;
          await this.plugin.saveSettings();
          this.display();
        }),
      )
      .addButton((button) =>
        button.setButtonText('全部不选').onClick(async () => {
          this.plugin.settings[options.settingKey] = [];
          this.plugin.settings[options.noneKey] = true;
          await this.plugin.saveSettings();
          this.display();
        }),
      )
      .addButton((button) => button.setButtonText('刷新').onClick(() => this.loadFolder(options)));

    if (isNone) {
      box.createDiv({ cls: 'xhs-bili-folder-hint', text: '已排除全部：本次同步将跳过收藏夹' });
    } else if (selectedIds.length === 0) {
      box.createDiv({ cls: 'xhs-bili-folder-hint', text: '当前未限定：将同步全部' });
    }
    const list = box.createDiv({ cls: 'xhs-bili-folder-list' });
    for (const item of cache.items) {
      const label = list.createEl('label', { cls: 'xhs-bili-folder-item' });
      const checkbox = label.createEl('input', { attr: { type: 'checkbox' } });
      checkbox.checked = !isNone && (selectedIds.length === 0 || selectedIds.includes(item.id));
      label.createEl('span', { text: `${item.name}（${item.count} 条）` });
      checkbox.onchange = async () => {
        this.toggleFolder(options.settingKey, options.noneKey, item.id, cache.items);
        await this.plugin.saveSettings();
        this.display();
      };
    }
  }

  async loadFolder(options) {
    if (this.plugin.folderLoading[options.cacheKey]) return;
    this.plugin.folderLoading[options.cacheKey] = true;
    this.plugin.folderCache[options.cacheKey] = null;
    this.display();
    try {
      const items = await options.load();
      this.plugin.folderCache[options.cacheKey] = { items, at: Date.now() };
    } catch (error) {
      this.plugin.folderCache[options.cacheKey] = { error: error.message };
    } finally {
      this.plugin.folderLoading[options.cacheKey] = false;
      this.display();
    }
  }

  toggleFolder(settingKey, noneKey, id, items) {
    const allIds = items.map((item) => item.id);
    const current = this.plugin.settings[settingKey] || [];
    let selected = current.length ? [...current] : [...allIds];
    selected = selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id];
    this.plugin.settings[settingKey] = selected.length === allIds.length && !this.plugin.settings[noneKey] ? [] : selected;
    this.plugin.settings[noneKey] = false;
  }

  renderOutputSection(containerEl) {
    containerEl.createEl('h3', { text: '输出与目录' });

    new Setting(containerEl)
      .setName('根目录')
      .setDesc('相对知识库根目录，例如 内容同步')
      .addText((text) =>
        text.setValue(this.plugin.settings.rootDir).onChange(async (value) => {
          this.plugin.settings.rootDir = value.trim().replace(/^\/+|\/+$/g, '') || DEFAULT_SETTINGS.rootDir;
          await this.plugin.saveSettings();
        }),
      );

    const dirSetting = (name, key, desc) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addText((text) =>
          text.setValue(this.plugin.settings[key]).onChange(async (value) => {
            this.plugin.settings[key] = value.trim() || DEFAULT_SETTINGS[key];
            await this.plugin.saveSettings();
          }),
        );

    dirSetting('小红书目录名', 'xhsDirName', '保存在根目录下的子目录');
    dirSetting('B 站目录名', 'biliDirName', '保存在根目录下的子目录');

    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: `实际结构：${joinPath(this.plugin.settings.rootDir, this.plugin.settings.xhsDirName)}/{昵称}/{收藏|点赞|我的发布}/标题 - ID.md，媒体在 …/媒体/{ID}/ 下。`,
    });
  }

  renderDateRangeSection(containerEl) {
    const settings = this.plugin.settings;
    containerEl.createEl('h3', { text: '同步时间范围' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '统一作用于：小红书「收藏 / 点赞 / 我的发布」和 B 站「收藏夹 / 稍后再看」。按条目发布时间过滤；没有发布时间时改用收藏时间（B 站可取，小红书通常没有）；时间未知的条目不过滤。区间按本机时区的自然日 00:00–23:59 计算。',
    });

    const range = resolveDateRange(settings);
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: range
        ? `当前生效：${DATE_RANGE_MODE_LABEL[settings.dateRangeMode]}（${range.label}）`
        : '当前生效：全部时间（不做过滤）',
    });

    new Setting(containerEl)
      .setName('时间范围')
      .setDesc('选择预设区间，或自定义起止日期')
      .addDropdown((dropdown) =>
        dropdown
          .addOptions({
            all: '全部时间',
            last7: '近 7 天',
            last30: '近 30 天',
            last90: '近 90 天',
            custom: '自定义区间',
          })
          .setValue(settings.dateRangeMode)
          .onChange(async (value) => {
            settings.dateRangeMode = value;
            await this.plugin.saveSettings();
            this.display();
          }),
      );

    if (settings.dateRangeMode === 'custom') {
      const dateSetting = (name, desc, key) =>
        new Setting(containerEl)
          .setName(name)
          .setDesc(desc)
          .addText((text) => {
            text.inputEl.type = 'date';
            text.setValue(settings[key]).onChange(async (value) => {
              settings[key] = String(value || '').slice(0, 10);
              await this.plugin.saveSettings();
            });
          });

      dateSetting('起始日期', '留空表示不限开始时间', 'dateRangeStart');
      dateSetting('结束日期', '留空表示截至今天', 'dateRangeEnd');
      containerEl.createEl('p', {
        cls: 'setting-item-description',
        text: '提示：起止日期填反了会自动对调；修改后无需重启，下次同步生效。',
      });
    }
  }

  renderPacingSection(containerEl) {
    containerEl.createEl('h3', { text: '同步节奏（限速）' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '平台对高频请求敏感。间隔太短容易触发验证码或限流，建议保持默认值。',
    });

    const rangeSetting = (name, minKey, maxKey, desc) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addText((text) =>
          text.setValue(String(this.plugin.settings[minKey])).onChange(async (value) => {
            const parsed = Number(value);
            if (Number.isFinite(parsed) && parsed >= 0) {
              this.plugin.settings[minKey] = parsed;
              await this.plugin.saveSettings();
            }
          }),
        )
        .addText((text) =>
          text.setValue(String(this.plugin.settings[maxKey])).onChange(async (value) => {
            const parsed = Number(value);
            if (Number.isFinite(parsed) && parsed >= 0) {
              this.plugin.settings[maxKey] = parsed;
              await this.plugin.saveSettings();
            }
          }),
        );

    rangeSetting('小红书请求间隔（毫秒）', 'xhsDelayMin', 'xhsDelayMax', '两个输入框分别是下限和上限，每次随机取值');
    rangeSetting('B 站请求间隔（毫秒）', 'biliDelayMin', 'biliDelayMax', '两个输入框分别是下限和上限，每次随机取值');

    new Setting(containerEl)
      .setName('每批处理条数')
      .setDesc('处理满这么多条后进入一次长等待')
      .addSlider((slider) =>
        slider
          .setLimits(1, 50, 1)
          .setValue(this.plugin.settings.batchSize)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.batchSize = value;
            await this.plugin.saveSettings();
          }),
      );

    rangeSetting('批量冷却时间（秒）', 'batchCooldownMin', 'batchCooldownMax', '设为 0 表示不冷却');
  }

  renderScheduleSection(containerEl) {
    const settings = this.plugin.settings;
    containerEl.createEl('h3', { text: '定时同步' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: '开启后按下面的条件自动同步，规则和手动同步完全一致：同样遵守时间范围、收藏夹筛选、配额与限速。正在同步时不会重复触发；定时任务失败只在状态栏和同步报告里记一条，不弹窗。',
    });

    new Setting(containerEl)
      .setName('启用定时同步')
      .setDesc('总开关，关闭后所有定时规则都不生效')
      .addToggle((component) =>
        component.setValue(settings.scheduleEnabled).onChange(async (value) => {
          settings.scheduleEnabled = value;
          await this.plugin.saveSettings();
          this.display();
        }),
      );

    if (!settings.scheduleEnabled) {
      containerEl.createEl('p', { cls: 'setting-item-description', text: '当前：未开启' });
      return;
    }

    new Setting(containerEl)
      .setName('定时同步小红书')
      .addToggle((component) =>
        component.setValue(settings.scheduleXhs).onChange(async (value) => {
          settings.scheduleXhs = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('定时同步 B 站')
      .addToggle((component) =>
        component.setValue(settings.scheduleBili).onChange(async (value) => {
          settings.scheduleBili = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('启动 Obsidian 后自动同步')
      .setDesc('打开 Obsidian 后等待指定分钟数并触发一次（插件重启会重新计时）')
      .addToggle((component) =>
        component.setValue(settings.scheduleOnStartup).onChange(async (value) => {
          settings.scheduleOnStartup = value;
          await this.plugin.saveSettings();
          this.display();
        }),
      )
      .addText((text) =>
        text.setPlaceholder('5').setValue(String(settings.scheduleStartupMinutes)).onChange(async (value) => {
          const parsed = Number(value);
          if (Number.isFinite(parsed) && parsed >= 0) {
            settings.scheduleStartupMinutes = Math.round(parsed);
            await this.plugin.saveSettings();
          }
        }),
      );

    new Setting(containerEl)
      .setName('每隔 N 小时同步一次')
      .setDesc('Obsidian 保持打开时生效；时间段内每小时检查一次')
      .addToggle((component) =>
        component.setValue(settings.scheduleOnInterval).onChange(async (value) => {
          settings.scheduleOnInterval = value;
          await this.plugin.saveSettings();
          this.display();
        }),
      )
      .addText((text) =>
        text.setPlaceholder('6').setValue(String(settings.scheduleIntervalHours)).onChange(async (value) => {
          const parsed = Number(value);
          if (Number.isFinite(parsed) && parsed >= 0) {
            settings.scheduleIntervalHours = parsed;
            await this.plugin.saveSettings();
          }
        }),
      );

    new Setting(containerEl)
      .setName('每天固定时间同步')
      .setDesc('24 小时制；当天错过（比如那时没开 Obsidian）会在下次检查时补跑一次')
      .addToggle((component) =>
        component.setValue(settings.scheduleOnDaily).onChange(async (value) => {
          settings.scheduleOnDaily = value;
          await this.plugin.saveSettings();
          this.display();
        }),
      )
      .addText((text) => {
        text.inputEl.type = 'time';
        text.setValue(settings.scheduleDailyTime).onChange(async (value) => {
          const clock = parseClock(value);
          if (!clock) return;
          settings.scheduleDailyTime = formatClock(clock.hours, clock.minutes);
          await this.plugin.saveSettings();
        });
      });

    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: `当前规则：${describeSchedule(settings)}`,
    });
  }

  renderWorkbench(containerEl) {
    containerEl.createEl('h3', { text: '同步工作台' });

    new Setting(containerEl)
      .setName('强制重新同步')
      .setDesc('开启后忽略已有记录，覆盖重写全部笔记与媒体')
      .addToggle((component) =>
        component.setValue(this.plugin.settings.forceResync).onChange(async (value) => {
          this.plugin.settings.forceResync = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('检测原文更新')
      .setDesc('开启后已同步条目也会重新抓取，正文或标题变化时更新笔记（标题变化会删掉旧文件）；关闭则只补新条目，避免覆盖你手动补的内容')
      .addToggle((component) =>
        component.setValue(this.plugin.settings.detectUpdates).onChange(async (value) => {
          this.plugin.settings.detectUpdates = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('单个媒体大小上限（MB）')
      .setDesc('超过上限的图片/视频直接跳过并在日志里说明；填 0 表示不限制')
      .addText((text) =>
        text.setValue(String(this.plugin.settings.maxMediaMB)).onChange(async (value) => {
          const parsed = Number(value);
          if (Number.isFinite(parsed) && parsed >= 0) {
            this.plugin.settings.maxMediaMB = Math.round(parsed);
            await this.plugin.saveSettings();
          }
        }),
      );

    new Setting(containerEl)
      .setName('同步完成后写报告')
      .setDesc('在根目录的「_同步报告」子目录里保存每轮结果与失败条目')
      .addToggle((component) =>
        component.setValue(this.plugin.settings.reportEnabled).onChange(async (value) => {
          this.plugin.settings.reportEnabled = value;
          await this.plugin.saveSettings();
        }),
      );

    if (this.plugin.running) {
      const stats = this.plugin.currentStats;
      new Setting(containerEl)
        .setName('同步进行中')
        .setDesc(
          stats
            ? `新增 ${stats.created}，更新 ${stats.updated ?? 0}，跳过 ${stats.skipped}，范围外 ${stats.filtered ?? 0}，失败 ${stats.failed}`
            : '正在准备数据…',
        )
        .addButton((button) =>
          button.setButtonText('停止同步').setWarning().onClick(() => this.plugin.stopSync()),
        );
    } else {
      new Setting(containerEl)
        .setName('开始同步')
        .setDesc(
          `首次同步建议先只开收藏，确认格式无误后再扩大范围｜${describeQuota(this.plugin.usage)}`,
        )
        .addButton((button) =>
          button.setButtonText('同步小红书').setCta().onClick(() => this.plugin.runSync(['xhs'])),
        )
        .addButton((button) => button.setButtonText('同步 B 站').onClick(() => this.plugin.runSync(['bili'])))
        .addButton((button) => button.setButtonText('全部同步').onClick(() => this.plugin.runSync(['xhs', 'bili'])));
    }

    const failures = this.plugin.failures || [];
    new Setting(containerEl)
      .setName('失败条目')
      .setDesc(
        failures.length
          ? `待重试 ${failures.length} 条：${failures
              .slice(-3)
              .map((item) => `${item.platform === 'xhs' ? '小红书' : 'B站'} ${item.title || item.id}`)
              .join('；')}`
          : '暂无失败记录',
      )
      .addButton((button) =>
        button
          .setButtonText('只重试失败项')
          .setDisabled(failures.length === 0)
          .onClick(() => this.plugin.runSync(['xhs', 'bili'], { retryOnly: true })),
      )
      .addButton((button) =>
        button
          .setButtonText('清空记录')
          .setDisabled(failures.length === 0)
          .onClick(async () => {
            this.plugin.failures = [];
            await this.plugin.saveSettings();
            this.display();
          }),
      );

    new Setting(containerEl)
      .setName('导出日志')
      .setDesc('把运行日志和关键配置写成 Markdown，放到「_同步报告」目录，方便排查或反馈')
      .addButton((button) => button.setButtonText('导出日志').onClick(() => this.plugin.exportLog()));

    const stats = this.plugin.lastStats;
    if (stats) {
      containerEl.createEl('p', {
        cls: 'setting-item-description',
        text: `上次结果：新增 ${stats.created}，更新 ${stats.updated ?? 0}，跳过 ${stats.skipped}，范围外 ${stats.filtered ?? 0}，失败 ${stats.failed}`,
      });
    }
    if (this.plugin.lastReportPath) {
      containerEl.createEl('p', {
        cls: 'setting-item-description',
        text: `最近报告：${this.plugin.lastReportPath}`,
      });
    }

    containerEl.createEl('h4', { text: '运行日志' });
    this.logEl = containerEl.createEl('pre', { cls: 'xhs-bili-sync-log' });
    this.renderLog();

    containerEl.createEl('h4', { text: '关于' });
    containerEl.createEl('p', {
      cls: 'setting-item-description',
      text: `版本 ${this.plugin.manifest?.version || ''}｜依赖与许可：xhshow-js（MIT，小红书请求签名）、qrcode（MIT，二维码绘制），版权与许可声明归原作者，本插件未修改其源码。登录态与同步记录只存在本机，不上传任何服务器。`,
    });
  }

  renderLog() {
    if (!this.logEl) return;
    const lines = this.plugin.logs || [];
    this.logEl.setText(lines.length ? lines.slice(-80).join('\n') : '暂无日志');
  }
}

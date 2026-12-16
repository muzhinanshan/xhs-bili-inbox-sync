// 小红书 Web API 客户端：只依赖注入的 request 函数，便于在 Node 里用假数据测试。
import { buildXhsHeaders } from './xhs-headers.mjs';
import { parseCookie, parseSetCookie, stringifyCookie } from './util.mjs';
import { withRetry } from './errors.mjs';

const HOST = 'https://edith.xiaohongshu.com';
const HOME = 'https://www.xiaohongshu.com/';
const DEFAULT_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

export class XhsError extends Error {
  constructor(message, { code, status, kind = 'api' } = {}) {
    super(message);
    this.name = 'XhsError';
    this.code = code;
    this.status = status;
    this.kind = kind;
  }
}

function buildQuery(params) {
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
}

export class XhsClient {
  /**
   * @param {{cookie: string, request: Function, userAgent?: string}} options
   */
  constructor({ cookie, request, userAgent = DEFAULT_UA }) {
    this.request = request;
    this.userAgent = userAgent;
    this.setCookie(cookie);
  }

  setCookie(cookie) {
    this.cookie = String(cookie || '');
    this.cookieDict = parseCookie(this.cookie);
  }

  /** 扫码登录不需要预先有真实账号，但签名需要 a1 / webId，缺失时生成一个客户端标识 */
  ensureIdentity() {
    let changed = false;
    if (!this.cookieDict.a1) {
      this.cookieDict.a1 = randomHex(52);
      changed = true;
    }
    if (!this.cookieDict.webId) {
      this.cookieDict.webId = randomUuid();
      changed = true;
    }
    if (changed) this.cookie = stringifyCookie(this.cookieDict);
    return this.cookie;
  }

  get loggedIn() {
    return Boolean(this.cookieDict.web_session || this.cookieDict.a1);
  }

  /** 统一错误分型的请求入口：网络 / 解析 / 限流类错误自动重试一次（登录接口不重试） */
  async call(path, options = {}) {
    const retries = /login\//.test(path) ? 0 : 1;
    return withRetry(() => this.requestOnce(path, options), { retries, waitMs: 500 });
  }

  async requestOnce(path, { method = 'GET', params, data } = {}) {
    const query = params ? buildQuery(params) : '';
    const uri = query ? `${path}?${query}` : path;
    const signParams = data || params || {};

    const headers = {
      'content-type': 'application/json;charset=UTF-8',
      'user-agent': this.userAgent,
      referer: HOME,
      origin: 'https://www.xiaohongshu.com',
      cookie: this.cookie,
      ...buildXhsHeaders({ method, uri: path, params: signParams, cookie: this.cookieDict }),
    };

    let response;
    try {
      response = await this.request({
        url: `${HOST}${uri}`,
        method,
        headers,
        body: data ? JSON.stringify(data) : undefined,
      });
    } catch (error) {
      throw new XhsError(`请求失败：${error.message}`, { kind: 'network' });
    }

    const status = response.status;
    if (status === 461 || status === 471 || status === 406) {
      throw new XhsError('触发平台安全验证，请稍后再试或重新登录', {
        status,
        kind: 'captcha',
      });
    }
    if (status === 429) {
      throw new XhsError('请求过于频繁，已被临时限流', { status, kind: 'ratelimit' });
    }
    if (status === 401 || status === 403) {
      throw new XhsError('登录状态无效或没有访问权限', { status, kind: 'auth' });
    }
    if (status === 404) {
      throw new XhsError('接口不存在或内容已被删除', { status, kind: 'notfound' });
    }

    const payload = response.json;
    if (!payload || typeof payload !== 'object') {
      throw new XhsError(`返回内容无法解析（HTTP ${status}）`, { status, kind: 'parse' });
    }
    if (payload.success === false || (payload.code !== undefined && payload.code !== 0 && payload.code !== 300)) {
      const message = payload.msg || payload.message || `接口错误 ${payload.code}`;
      let kind = 'api';
      if (/登录|login/i.test(message) || payload.code === -101) kind = 'auth';
      else if (/频繁|限流|过多/.test(message)) kind = 'ratelimit';
      else if (/不存在|已删除|不可见/.test(message)) kind = 'notfound';
      throw new XhsError(message, { code: payload.code, status, kind });
    }
    this.lastResponse = response;
    return payload.data ?? payload;
  }

  /** 创建扫码登录二维码 */
  async createQrLogin() {
    this.ensureIdentity();
    const data = await this.call('/api/sns/web/v1/login/qrcode/create', {
      method: 'POST',
      data: { qr_type: 1 },
    });
    if (!data?.qr_id || !data?.code || !data?.url) {
      throw new XhsError('二维码接口没有返回有效数据', { kind: 'api' });
    }
    return {
      qrId: data.qr_id,
      code: data.code,
      url: data.url,
      expiresIn: 180,
    };
  }

  /**
   * 查询扫码状态；确认成功后把登录态合并进 Cookie。
   * @returns {{status: 'waiting'|'scanned'|'confirmed'|'expired', cookie?: string, nickname?: string}}
   */
  async queryQrLogin(qrId, code) {
    const data = await this.call('/api/sns/web/v1/login/qrcode/status', {
      params: { qr_id: qrId, code },
    });
    const map = { 0: 'waiting', 1: 'scanned', 2: 'confirmed', 3: 'expired' };
    const status = map[data?.code_status] || 'waiting';
    if (status !== 'confirmed') return { status };

    let info = data?.login_info || data?.loginInfo || {};
    if (typeof info === 'string') {
      try {
        info = JSON.parse(info);
      } catch {
        info = {};
      }
    }
    const extra = {};
    for (const [key, value] of Object.entries(info)) {
      if (typeof value === 'string' && value) extra[key === 'session' ? 'web_session' : key] = value;
    }
    Object.assign(extra, parseSetCookie(this.lastResponse?.headers));
    const merged = { ...this.cookieDict, ...extra };
    this.setCookie(stringifyCookie(merged));

    return {
      status,
      cookie: this.cookie,
      nickname: info.nickname || info.user_name || '',
    };
  }

  async getSelfInfo() {
    const data = await this.call('/api/sns/web/v2/user/me');
    return normalizeSelf(data);
  }

  async listCollected(userId, cursor = '') {
    const data = await this.call('/api/sns/web/v2/note/collect/page', {
      params: { user_id: userId, num: 30, cursor },
    });
    return normalizeList(data);
  }

  /** 按专辑拉取收藏内容（board_id 来自收藏专辑列表） */
  async listBoardNotes(boardId, cursor = '') {
    const data = await this.call('/api/sns/web/v1/board/note', {
      params: { board_id: boardId, num: 30, cursor },
    });
    return normalizeList(data);
  }

  /**
   * 收藏专辑列表：优先走 Web API /api/sns/web/v1/board/user 按 page 分页拿全量；
   * 若接口不可用或解析不到数组，回退个人主页 SSR 的 __INITIAL_STATE__.board.userBoardList（仅首屏约 30 个）。
   * 返回 [{id, name, total, privacy}]，按 id 去重。
   */
  async listBoards(userId) {
    if (!userId) throw new XhsError('缺少用户 ID，无法获取收藏专辑', { kind: 'api' });

    let apiBoards = [];
    try {
      const maxPages = 50; // 每页 30，上限 1500 个专辑，防止接口异常导致死循环
      let prevIds = '';
      for (let page = 1; page <= maxPages; page += 1) {
        const data = await this.call('/api/sns/web/v1/board/user', {
          params: { user_id: userId, num: 30, page },
        });
        const pageBoards = normalizeBoardList(data);
        if (pageBoards.length === 0) break;
        const pageIds = pageBoards.map((board) => board.id).join(',');
        if (pageIds === prevIds) break; // 接口忽略了 page 参数，别重复请求
        prevIds = pageIds;
        apiBoards.push(...pageBoards);
        if (pageBoards.length < 30) break;
      }
    } catch {
      // 接口不可用（结构变化 / 未登录 / 风控）→ 用 SSR 兜底，不让用户完全拿不到列表
      apiBoards = [];
    }
    if (apiBoards.length >= 30) return dedupeBoards(apiBoards);

    // SSR 兜底（也可能补足 API 未覆盖的专辑）
    let ssrBoards = [];
    try {
      const url = `https://www.xiaohongshu.com/user/profile/${encodeURIComponent(userId)}?tab=fav&subTab=board`;
      const response = await this.request({
        url,
        method: 'GET',
        headers: {
          'user-agent': this.userAgent,
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          referer: 'https://www.xiaohongshu.com/',
          cookie: this.cookie,
        },
      });
      ssrBoards = parseProfileBoards(response.text || '') || [];
    } catch {
      ssrBoards = [];
    }
    const merged = dedupeBoards([...apiBoards, ...ssrBoards]);
    if (merged.length === 0) {
      throw new XhsError('未能获取收藏专辑列表（接口与页面均未返回可用数据）', { kind: 'api' });
    }
    return merged;
  }

  async listLiked(userId, cursor = '') {
    const data = await this.call('/api/sns/web/v1/note/like/page', {
      params: { user_id: userId, num: 30, cursor },
    });
    return normalizeList(data);
  }

  async listPosted(userId, cursor = '') {
    const data = await this.call('/api/sns/web/v1/user_posted', {
      params: { user_id: userId, num: 30, cursor, image_scenes: 'FD_WM_WEBP' },
    });
    return normalizeList(data);
  }

  /** 笔记详情：优先走 feed 接口，失败时回退到页面内嵌的 __INITIAL_STATE__ */
  async getNote(noteId, xsecToken = '', xsecSource = 'pc_feed') {
    try {
      const data = await this.call('/api/sns/web/v1/feed', {
        method: 'POST',
        data: {
          source_note_id: noteId,
          image_formats: ['jpg', 'webp', 'avif'],
          extra: { need_body_topic: 1 },
          xsec_source: xsecSource || 'pc_feed',
          xsec_token: xsecToken || '',
        },
      });
      const card = data?.items?.[0]?.note_card;
      if (!card) throw new XhsError('笔记不存在或已被删除', { kind: 'notfound' });
      return card;
    } catch (error) {
      if (error.kind === 'auth' || error.kind === 'captcha') throw error;
      return await this.getNoteFromHtml(noteId, xsecToken, xsecSource);
    }
  }

  async getNoteFromHtml(noteId, xsecToken = '', xsecSource = 'pc_feed') {
    const query = `?xsec_token=${encodeURIComponent(xsecToken)}&xsec_source=${encodeURIComponent(
      xsecSource || 'pc_feed',
    )}`;
    const response = await this.request({
      url: `${HOME}explore/${noteId}${query}`,
      method: 'GET',
      headers: {
        'user-agent': this.userAgent,
        referer: HOME,
        cookie: this.cookie,
      },
    });
    const html = response.text || '';
    const match = html.match(/window\.__INITIAL_STATE__=(\{.*?\})<\/script>/s);
    if (!match) throw new XhsError('笔记页面解析失败', { kind: 'parse' });
    let state;
    try {
      state = JSON.parse(match[1].replace(/\bundefined\b/g, '""'));
    } catch (error) {
      throw new XhsError('笔记页面数据不是合法 JSON', { kind: 'parse' });
    }
    const card = state?.note?.noteDetailMap?.[noteId]?.note;
    if (!card) throw new XhsError('笔记不存在或需要登录后查看', { kind: 'notfound' });
    return card;
  }

  async listComments(noteId, xsecToken = '', cursor = '') {
    const data = await this.call('/api/sns/web/v2/comment/page', {
      params: {
        note_id: noteId,
        cursor,
        image_formats: 'jpg,webp,avif',
        xsec_token: xsecToken || '',
      },
    });
    return {
      comments: Array.isArray(data?.comments) ? data.comments : [],
      cursor: data?.cursor || '',
      hasMore: Boolean(data?.has_more),
    };
  }
}

function randomHex(length) {
  let out = '';
  while (out.length < length) {
    out += Math.floor(Math.random() * 0xffffffff)
      .toString(16)
      .padStart(8, '0');
  }
  return out.slice(0, length);
}

function randomUuid() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.randomUUID) return cryptoObj.randomUUID().replace(/-/g, '');
  return randomHex(32);
}

function normalizeSelf(data) {
  const raw = data?.user || data || {};
  return {
    userId:
      raw.user_id || raw.userId || raw.userid || raw.id || data?.user_id || data?.user_id_str || '',
    nickname:
      raw.nickname || raw.nick_name || raw.name || raw.user_name || raw.username || '小红书账号',
    avatar: raw.avatar || raw.image || '',
  };
}

/** 从个人主页 HTML 中解析收藏专辑列表；解析失败返回 null */
export function parseProfileBoards(html) {
  const marker = '__INITIAL_STATE__=';
  const index = String(html || '').indexOf(marker);
  if (index < 0) return null;
  const head = html.slice(index + marker.length);
  let depth = 0;
  let end = -1;
  for (let i = 0; i < head.length; i += 1) {
    if (head[i] === '{') depth += 1;
    else if (head[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  if (end < 0) return null;
  let state;
  try {
    state = JSON.parse(head.slice(0, end).replace(/\bundefined\b/g, 'null'));
  } catch {
    return null;
  }
  const list = state?.board?.userBoardList;
  if (!Array.isArray(list)) return null;
  return list.map((item) => ({
    id: String(item?.id || ''),
    name: String(item?.name || '(未命名专辑)'),
    total: Number(item?.total) || 0,
    privacy: Number(item?.privacy) || 0,
  }));
}

/**
 * 宽容解析专辑列表响应：开源实现未公开确切字段名，兼容多种常见结构。
 * 只在能定位到数组且元素含可用 id 时返回，避免把非列表响应误当成空列表而提前停止翻页。
 */
export function normalizeBoardList(data) {
  const candidates = [
    data?.boards,
    data?.board_list,
    data?.boardList,
    data?.user_board_list,
    data?.userBoardList,
    data?.list,
    data?.items,
    data?.data?.boards,
    data?.data?.board_list,
    data?.data?.boardList,
    data?.data?.userBoardList,
    data?.data?.list,
    data?.data?.items,
  ];
  const list = candidates.find((item) => Array.isArray(item));
  if (!list) return [];
  return list
    .map((item) => ({
      id: String(item?.board_id ?? item?.boardId ?? item?.id ?? ''),
      name: String(item?.name ?? item?.title ?? '(未命名专辑)'),
      total: Number(item?.note_count ?? item?.noteCount ?? item?.total ?? item?.count) || 0,
      privacy: Number(item?.privacy ?? 0),
    }))
    .filter((board) => board.id);
}

/** 按 id 去重，先出现者优先 */
function dedupeBoards(boards) {
  const seen = new Set();
  return boards.filter((board) => {
    if (!board?.id || seen.has(board.id)) return false;
    seen.add(board.id);
    return true;
  });
}

function normalizeList(data) {
  const notes = Array.isArray(data?.notes) ? data.notes : [];
  return {
    notes: notes.map((item) => ({
      noteId: item.note_id || item.noteId || item.id || item.note_card?.note_id || '',
      xsecToken: item.xsec_token || item.xsecToken || '',
      xsecSource: item.xsec_source || item.xsecSource || 'pc_feed',
      title: item.display_title || item.note_card?.display_title || '',
      noteType: item.type || item.note_card?.type || '',
    })),
    cursor: data?.cursor || '',
    hasMore: Boolean(data?.has_more),
  };
}

export { DEFAULT_UA as XHS_DEFAULT_UA };

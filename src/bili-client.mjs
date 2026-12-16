// B 站 Web API 客户端：收藏夹、稍后再看、视频详情、CC 字幕。
import { signWbi, keyFromUrl } from './bili-sign.mjs';
import { withRetry } from './errors.mjs';

const API = 'https://api.bilibili.com';
const REFERER = 'https://www.bilibili.com/';
const DEFAULT_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

export class BiliError extends Error {
  constructor(message, { code, status, kind = 'api' } = {}) {
    super(message);
    this.name = 'BiliError';
    this.code = code;
    this.status = status;
    this.kind = kind;
  }
}

export class BiliClient {
  /**
   * @param {{cookie: string, request: Function, userAgent?: string}} options
   */
  constructor({ cookie, request, userAgent = DEFAULT_UA }) {
    this.cookie = String(cookie || '');
    this.request = request;
    this.userAgent = userAgent;
    this.wbi = null;
    this.account = null;
  }

  get loggedIn() {
    return /SESSDATA=/.test(this.cookie);
  }

  /** 网络 / 解析 / 限流类错误自动重试一次 */
  async call(path, params = {}, options = {}) {
    return withRetry(() => this.requestOnce(path, params, options), { retries: 1, waitMs: 500 });
  }

  async requestOnce(path, params = {}, { needWbi = false, allowCodes = [] } = {}) {
    let finalParams = { ...params };
    if (needWbi) {
      const keys = await this.getWbiKeys();
      finalParams = signWbi(finalParams, keys);
    }
    const query = Object.entries(finalParams)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
    const url = `${API}${path}${query ? `?${query}` : ''}`;

    let response;
    try {
      response = await this.request({
        url,
        method: 'GET',
        headers: {
          'user-agent': this.userAgent,
          referer: REFERER,
          origin: 'https://www.bilibili.com',
          cookie: this.cookie,
        },
      });
    } catch (error) {
      throw new BiliError(`请求失败：${error.message}`, { kind: 'network' });
    }

    const status = response.status;
    if (status === 412) {
      throw new BiliError('触发 B 站风控校验，请稍后再试', { status, kind: 'captcha' });
    }
    if (status === 429) {
      throw new BiliError('请求过于频繁，已被临时限流', { status, kind: 'ratelimit' });
    }
    if (status === 404) {
      throw new BiliError('接口不存在或内容已被删除', { status, kind: 'notfound' });
    }

    const payload = response.json;
    if (!payload || typeof payload !== 'object') {
      throw new BiliError(`返回内容无法解析（HTTP ${status}）`, {
        status,
        kind: 'parse',
      });
    }
    if (payload.code !== 0 && payload.code !== undefined && !allowCodes.includes(payload.code)) {
      const message = payload.message || `接口错误 ${payload.code}`;
      let kind = 'api';
      if (payload.code === -101 || payload.code === -400 && /登录/.test(message)) kind = 'auth';
      if (payload.code === -403) kind = 'auth';
      if (payload.code === -799 || payload.code === -509) kind = 'ratelimit';
      if (payload.code === -352 || payload.code === -412) kind = 'captcha';
      if (payload.code === -404 || payload.code === 62002) kind = 'notfound';
      throw new BiliError(message, { code: payload.code, status, kind });
    }
    return payload.data ?? payload.result ?? payload;
  }

  /** 登录态 + WBI 实时口令（每日轮换，缓存到本次会话） */
  async getAccount({ force = false } = {}) {
    if (this.account && !force) return this.account;
    const data = await this.call('/x/web-interface/nav', {}, { allowCodes: [-101] });
    const imgKey = keyFromUrl(data?.wbi_img?.img_url);
    const subKey = keyFromUrl(data?.wbi_img?.sub_url);
    if (imgKey && subKey) this.wbi = { imgKey, subKey };
    this.account = {
      isLogin: Boolean(data?.isLogin),
      mid: data?.mid || 0,
      uname: data?.uname || 'B站账号',
      avatar: data?.face || '',
    };
    return this.account;
  }

  async getWbiKeys() {
    if (!this.wbi) await this.getAccount();
    return this.wbi || { imgKey: '', subKey: '' };
  }

  async listFavFolders(mid) {
    const data = await this.call('/x/v3/fav/folder/created/list-all', { up_mid: mid });
    const list = Array.isArray(data?.list) ? data.list : [];
    return list.map((folder) => ({
      id: folder.id,
      fid: folder.fid,
      title: folder.title || `收藏夹 ${folder.id}`,
      mediaCount: folder.media_count ?? 0,
    }));
  }

  async listFavMedia(mediaId, page = 1, pageSize = 20) {
    const data = await this.call('/x/v3/fav/resource/list', {
      media_id: mediaId,
      pn: page,
      ps: pageSize,
      order: 'mtime',
      platform: 'web',
    });
    const medias = Array.isArray(data?.medias) ? data.medias : [];
    return {
      info: {
        title: data?.info?.title || '',
        mediaCount: data?.info?.media_count ?? 0,
      },
      items: medias.map((item) => ({
        id: item.id,
        type: item.type,
        bvid: item.bvid || item.bv_id || '',
        title: item.title || '',
        cover: item.cover || '',
        intro: item.intro || '',
        duration: item.duration || 0,
        upper: item.upper?.name || '',
        upperMid: item.upper?.mid || 0,
        play: item.cnt_info?.play ?? 0,
        danmaku: item.cnt_info?.danmaku ?? 0,
        collect: item.cnt_info?.collect ?? 0,
        pubtime: item.pubtime || item.ctime || 0,
        favTime: item.fav_time || 0,
      })),
      hasMore: Boolean(data?.has_more),
    };
  }

  async listToView() {
    const data = await this.call('/x/v2/history/toview');
    const list = Array.isArray(data?.list) ? data.list : [];
    return list.map((item) => ({
      bvid: item.bvid || '',
      aid: item.aid || 0,
      title: item.title || '',
      cover: item.pic || '',
      intro: item.desc || '',
      duration: item.duration || 0,
      upper: item.owner?.name || '',
      upperMid: item.owner?.mid || 0,
      pubtime: item.pubdate || 0,
      favTime: (item.add_at || 0) * 1000,
      shortLink: item.short_link_v2 || '',
    }));
  }

  async getVideo(bvid) {
    const data = await this.call('/x/web-interface/view', { bvid });
    return {
      aid: data.aid,
      bvid: data.bvid || bvid,
      cid: data.cid,
      title: data.title || '',
      desc: data.desc || '',
      cover: data.pic || '',
      duration: data.duration || 0,
      tname: data.tname || '',
      owner: { mid: data.owner?.mid || 0, name: data.owner?.name || '' },
      stat: {
        view: data.stat?.view ?? 0,
        danmaku: data.stat?.danmaku ?? 0,
        reply: data.stat?.reply ?? 0,
        favorite: data.stat?.favorite ?? 0,
        coin: data.stat?.coin ?? 0,
        share: data.stat?.share ?? 0,
        like: data.stat?.like ?? 0,
      },
      pubdate: data.pubdate || 0,
      pages: Array.isArray(data.pages) ? data.pages.map((p) => ({ cid: p.cid, part: p.part })) : [],
      url: `https://www.bilibili.com/video/${data.bvid || bvid}`,
    };
  }

  /** 拉取 CC 字幕（含 AI 字幕），返回纯文本；没有字幕时返回空串 */
  async getSubtitleText(video) {
    const data = await this.call(
      '/x/player/wbi/v2',
      { aid: video.aid, cid: video.cid, bvid: video.bvid },
      { needWbi: true },
    );
    const subtitles = data?.subtitle?.subtitles;
    if (!Array.isArray(subtitles) || subtitles.length === 0) return '';
    const chosen = subtitles.find((item) => /zh/i.test(item.lan)) || subtitles[0];
    const rawUrl = chosen.subtitle_url || '';
    if (!rawUrl) return '';
    const url = rawUrl.startsWith('//') ? `https:${rawUrl}` : rawUrl;
    const response = await this.request({
      url,
      method: 'GET',
      headers: { 'user-agent': this.userAgent, referer: REFERER },
    });
    const body = response.json?.body;
    if (!Array.isArray(body)) return '';
    return body
      .map((line) => String(line.content || '').trim())
      .filter(Boolean)
      .join('\n');
  }
}

export { DEFAULT_UA as BILI_DEFAULT_UA };

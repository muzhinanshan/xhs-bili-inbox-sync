import { md5 } from './crypto.mjs';

export const TRIAL_LIMIT = 30;
export const EXTRA_BATCH = 100;

/**
 * 授权码格式：XHS-<L|B>-<8 位载荷>-<8 位校验>
 * L = 永久不限量，B = 加量包（+100 条）
 * 完全离线校验：校验值由内置盐值 + 类型 + 载荷算出，不依赖任何服务器。
 */
const LICENSE_SALT = 'xhs-bili-inbox-sync|2026-12|8f2c41d7b9';
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const BODY_REGEX = /^XHS([LB])([0-9A-HJKMNP-TV-Z]{8})([0-9A-HJKMNP-TV-Z]{8})$/;

export const LIFETIME_PLAN = {
  id: 'lifetime',
  title: '永久买断',
  price: '¥9.9',
  originalLabel: '后续恢复价 ¥29',
  priceLabel: '早鸟价 ¥9.9 · 一次买断',
  detail: '一次买断，同版本不涨价；不限条数，两个平台通用',
  badge: '最划算',
  linkKey: 'buyLinkLifetime',
  featured: true,
};

export const TRIAL_PLAN = {
  id: 'trial',
  title: '免费试用',
  price: '¥0',
  detail: `${TRIAL_LIMIT} 条，两平台合计；永久有效，不按次重置`,
  linkKey: 'buyLinkTrial',
  featured: false,
};

export const BOOST_PLAN = {
  id: 'boost',
  title: '加油包',
  price: '¥5',
  detail: `+${EXTRA_BATCH} 条，可叠加；只补量，不等于买断`,
  linkKey: 'buyLinkBoost',
  featured: false,
};

export const UPGRADE_HINT = '再加 ¥4.9 就是永久不限量';

/** 购买链接只接受 http(s)，留空或非法值一律视为未配置 */
export function normalizeBuyLink(raw) {
  const url = String(raw || '').trim();
  return /^https?:\/\/\S+$/i.test(url) ? url : '';
}

export const PRICING = [LIFETIME_PLAN, TRIAL_PLAN, BOOST_PLAN];

export class QuotaExceededError extends Error {
  constructor(message = `免费试用额度已用完（${TRIAL_LIMIT} 条）`) {
    super(message);
    this.name = 'QuotaExceededError';
    this.kind = 'quota';
  }
}

function checksum(body) {
  const hex = md5(`${LICENSE_SALT}|${body}`) + md5(`${body}|${LICENSE_SALT}|${body.length}`);
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    out += ALPHABET[parseInt(hex.slice(i * 3, i * 3 + 3), 16) % 32];
  }
  return out;
}

export function randomPayload(length = 8) {
  const bytes = new Uint8Array(length);
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.getRandomValues) cryptoObj.getRandomValues(bytes);
  else for (let i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes)
    .map((byte) => ALPHABET[byte % 32])
    .join('');
}

/** 生成授权码；type: 'lifetime' | 'extra' */
export function generateLicenseCode(type = 'lifetime') {
  if (type !== 'lifetime' && type !== 'extra') throw new Error(`未知的授权码类型：${type}`);
  const letter = type === 'lifetime' ? 'L' : 'B';
  const payload = randomPayload(8);
  return `XHS-${letter}-${payload}-${checksum(letter + payload)}`;
}

/** 解析并校验授权码（大小写、空格、连字符都容错） */
export function parseLicenseCode(input) {
  const cleaned = String(input || '')
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '');
  const matched = BODY_REGEX.exec(cleaned);
  if (!matched) return { ok: false, reason: 'format' };
  const [, letter, payload, check] = matched;
  if (checksum(letter + payload) !== check) return { ok: false, reason: 'checksum' };
  return { ok: true, type: letter === 'L' ? 'lifetime' : 'extra', payload };
}

export function normalizeUsage(raw) {
  const used = Number(raw?.used);
  const bonus = Number(raw?.bonus);
  return {
    used: Number.isFinite(used) && used > 0 ? Math.floor(used) : 0,
    bonus: Number.isFinite(bonus) && bonus > 0 ? Math.floor(bonus) : 0,
    lifetime: raw?.lifetime === true,
    redeemed: Array.isArray(raw?.redeemed) ? raw.redeemed.filter((item) => typeof item === 'string') : [],
    activatedAt: typeof raw?.activatedAt === 'string' ? raw.activatedAt : '',
  };
}

/** 剩余可入库条数；永久版返回 Infinity */
export function remainingQuota(usage) {
  if (usage.lifetime) return Infinity;
  return Math.max(0, TRIAL_LIMIT + usage.bonus - usage.used);
}

/** 给同步流程用的额度守卫：只有真正新增入库才调用 consume() */
export function createQuotaGuard({ usage, persist }) {
  return {
    get unlimited() {
      return usage.lifetime === true;
    },
    get used() {
      return usage.used;
    },
    get remaining() {
      return remainingQuota(usage);
    },
    async consume() {
      if (usage.lifetime) return Infinity;
      usage.used += 1;
      if (persist) await persist();
      return remainingQuota(usage);
    },
  };
}

/**
 * 兑换授权码，返回新的 usage（不直接修改传入对象）
 * @returns {{ok: boolean, reason?: 'format'|'checksum'|'used', type?: 'lifetime'|'extra', usage: object}}
 */
export function redeemLicense(usage, code) {
  const parsed = parseLicenseCode(code);
  if (!parsed.ok) return { ok: false, reason: parsed.reason, usage };
  if (usage.redeemed.includes(parsed.payload)) return { ok: false, reason: 'used', usage };

  const next = normalizeUsage(usage);
  next.redeemed = [...next.redeemed, parsed.payload];
  next.activatedAt = new Date().toISOString();
  if (parsed.type === 'lifetime') next.lifetime = true;
  else next.bonus += EXTRA_BATCH;
  return { ok: true, type: parsed.type, usage: next };
}

/** 设置页展示用的额度文案 */
export function describeQuota(usage) {
  if (usage.lifetime) {
    return `永久不限量（已累计入库 ${usage.used} 条）`;
  }
  return `剩余 ${remainingQuota(usage)} 条（试用 ${TRIAL_LIMIT} + 加量 ${usage.bonus} − 已用 ${usage.used}）`;
}

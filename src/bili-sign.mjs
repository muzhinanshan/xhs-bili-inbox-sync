// B 站 WBI 签名（2023 年 3 月起 Web 端查询接口的风控参数 w_rid / wts）
import { md5 } from './crypto.mjs';

const MIXIN_KEY_ENC_TAB = [
  46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
  33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
  61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
  36, 20, 34, 44, 52,
];

export function mixinKey(imgKey, subKey) {
  const raw = `${imgKey}${subKey}`;
  return MIXIN_KEY_ENC_TAB.map((index) => raw[index] || '').join('').slice(0, 32);
}

/** 从 nav / bili_ticket 返回的图片地址里取出 key */
export function keyFromUrl(url) {
  const name = String(url || '').split('/').pop() || '';
  return name.split('.')[0];
}

/**
 * 给查询参数加 wts 与 w_rid。
 * @param {Record<string, string|number>} params
 * @param {{imgKey: string, subKey: string, wts?: number}} options
 */
export function signWbi(params, { imgKey, subKey, wts } = {}) {
  const timestamp = wts ?? Math.floor(Date.now() / 1000);
  const withTs = { ...params, wts: timestamp };
  const query = Object.keys(withTs)
    .sort()
    .map((key) => {
      const value = String(withTs[key]).replace(/[!'()*]/g, '');
      return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
    })
    .join('&');
  return { ...withTs, w_rid: md5(query + mixinKey(imgKey, subKey)) };
}

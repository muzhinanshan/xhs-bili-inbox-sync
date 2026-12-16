// 小红书请求头：基于 MIT 协议的开源签名库 xhshow-js（实时 x-s / x-s-common 算法）。
import { Client } from 'xhshow-js';

const signer = new Client();
const XSEC_APP_ID = 'xhs-pc-web';

/**
 * 生成一组小红书 Web 请求头。
 * GET 时 params 为查询参数对象，POST 时 params 为 JSON 请求体对象。
 * @param {{method?: string, uri: string, params?: object, cookie: Record<string, string>}} input
 */
export function buildXhsHeaders({ method = 'GET', uri, params = {}, cookie = {} }) {
  const upper = String(method).toUpperCase();
  const a1 = cookie.a1 || '';
  const timestamp = Date.now();
  return {
    'x-s': signer.signXS(upper, uri, a1, XSEC_APP_ID, params, timestamp),
    'x-t': String(signer.getXT(timestamp / 1000)),
    'x-s-common': signer.signXSCommon({ a1, webId: cookie.webId || '' }),
    'x-b3-traceid': signer.getB3TraceId(),
    'x-xray-traceid': signer.getXrayTraceId(),
  };
}

export { XSEC_APP_ID };

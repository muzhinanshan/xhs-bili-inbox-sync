// 错误分型与自动重试：把网络 / 平台异常归一成固定 kind，供同步流程与设置页给出不同文案。
import { sleep } from './util.mjs';

export const ERROR_KIND_LABEL = {
  auth: '登录失效',
  captcha: '安全验证',
  ratelimit: '触发限流',
  notfound: '内容不存在',
  parse: '解析失败',
  network: '网络异常',
  quota: '额度用完',
  api: '接口错误',
};

export const ERROR_KIND_HINT = {
  auth: '重新扫码登录或粘贴新的 Cookie 后再同步',
  captcha: '平台要求人机验证，请间隔一段时间再同步，必要时重新登录',
  ratelimit: '请求过于频繁，已自动放慢并重试，建议拉大请求间隔',
  notfound: '原文已被删除或不可见，已跳过',
  parse: '页面/接口结构变化导致解析失败，已记录，可稍后重试',
  network: '检查网络或代理后重试',
  quota: '在设置页输入授权码即可继续',
  api: '平台接口返回错误，可稍后重试',
};

// 限流/安全验证走整平台退避（runPlatform），这里只对瞬时抖动做一次快速重试
const RETRYABLE = new Set(['network', 'parse']);

/** 归一化错误类型；无法识别时按 api 处理 */
export function classifyError(error) {
  const kind = error?.kind;
  if (kind && ERROR_KIND_LABEL[kind]) return kind;
  const status = Number(error?.status) || 0;
  if (status === 429) return 'ratelimit';
  if (status === 401 || status === 403) return 'auth';
  if (status === 404) return 'notfound';
  if (error?.name === 'TypeError' && /fetch|network/i.test(String(error.message || ''))) return 'network';
  return 'api';
}

/** 网络 / 解析这类瞬时错误可以自动重试一次（限流交给整平台退避） */
export function isRetryable(error) {
  return RETRYABLE.has(classifyError(error));
}

/** 给用户看的完整文案：类型 + 原始信息 + 处理建议 */
export function describeError(error) {
  const kind = classifyError(error);
  const message = String(error?.message || '未知错误');
  const hint = ERROR_KIND_HINT[kind];
  return hint ? `${ERROR_KIND_LABEL[kind]}：${message}（${hint}）` : message;
}

/**
 * 可重试任务包装：默认最多重试 1 次，只对瞬时错误重试。
 * @param {() => Promise<any>} task
 * @param {{retries?: number, waitMs?: number, onRetry?: Function}} options
 */
export async function withRetry(task, { retries = 1, waitMs = 400, onRetry } = {}) {
  let attempt = 0;
  for (;;) {
    try {
      return await task(attempt);
    } catch (error) {
      if (attempt >= retries || !isRetryable(error)) throw error;
      attempt += 1;
      if (typeof onRetry === 'function') onRetry(error, attempt);
      if (waitMs > 0) await sleep(waitMs * attempt);
    }
  }
}

/** 触发风控后的指数退避秒数：60 / 180 / 540 */
export const BACKOFF_SECONDS = [60, 180, 540];

export function backoffSeconds(attempt) {
  const index = Math.max(0, Math.min(BACKOFF_SECONDS.length - 1, Number(attempt) || 0));
  return BACKOFF_SECONDS[index];
}

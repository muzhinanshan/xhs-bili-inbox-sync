export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function randomInt(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}

/** 文件名清洗：去掉 Windows / Obsidian 不接受的字符，并限制长度 */
export function safeFileName(text, fallback = '未命名') {
  const cleaned = String(text || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ')
    .replace(/[#^[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '');
  if (!cleaned) return fallback;
  return cleaned.length > 80 ? cleaned.slice(0, 80).trim() : cleaned;
}

/** 把 "1.2万" / "3,456" 这类展示值转成数字，便于 Dataview 排序 */
export function parseCount(value) {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const text = String(value).replace(/,/g, '').trim();
  const match = text.match(/^([\d.]+)\s*(万|w|W|亿)?$/);
  if (!match) return 0;
  const num = Number(match[1]);
  if (!Number.isFinite(num)) return 0;
  const unit = match[2];
  if (unit === '亿') return Math.round(num * 100000000);
  if (unit) return Math.round(num * 10000);
  return Math.round(num);
}

/** 秒 / 毫秒时间戳 → ISO 字符串；无效返回空串 */
export function toIso(value) {
  if (value === undefined || value === null || value === '') return '';
  let ms = Number(value);
  if (!Number.isFinite(ms) || ms <= 0) return '';
  if (ms < 1e12) ms *= 1000;
  return new Date(ms).toISOString();
}

export function secondsToClock(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

export function joinPath(...parts) {
  return parts
    .filter((part) => part !== undefined && part !== null && part !== '')
    .map((part) => String(part).replace(/^[\\/]+|[\\/]+$/g, ''))
    .filter(Boolean)
    .join('/');
}

/** "a1=xxx; web_session=yyy" → { a1: 'xxx', web_session: 'yyy' } */
export function parseCookie(cookie) {
  const dict = {};
  for (const part of String(cookie || '').split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const index = trimmed.indexOf('=');
    if (index <= 0) continue;
    dict[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim();
  }
  return dict;
}

/** 对象 → Cookie 请求头字符串 */
export function stringifyCookie(dict) {
  return Object.entries(dict || {})
    .filter(([key, value]) => key && value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${value}`)
    .join('; ');
}

/** 按名称解析 Set-Cookie 响应头（兼容数组、换行和逗号拼接） */
export function parseSetCookie(headers) {
  const result = {};
  if (!headers) return result;
  const raw = headers['set-cookie'] || headers['Set-Cookie'] || [];
  const list = Array.isArray(raw) ? raw : String(raw).split(/\n|,(?=\s*[A-Za-z0-9_-]+=)/);
  for (const item of list) {
    const first = String(item).split(';')[0].trim();
    const index = first.indexOf('=');
    if (index <= 0) continue;
    result[first.slice(0, index).trim()] = first.slice(index + 1).trim();
  }
  return result;
}

export function safeTag(text) {
  return String(text || '')
    .replace(/[#,\s]+/g, '-')
    .replace(/[<>:"/\\|?*[\]^]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

/** 把 URL 路径里的扩展名推断出来，例如 .webp / .jpg */
export function extFromUrl(url, fallback = 'jpg') {
  const clean = String(url || '').split('?')[0].split('#')[0];
  const match = clean.match(/\.([a-zA-Z0-9]{2,5})$/);
  if (!match) return fallback;
  const ext = match[1].toLowerCase();
  return ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'mp4', 'm4a'].includes(ext) ? ext : fallback;
}

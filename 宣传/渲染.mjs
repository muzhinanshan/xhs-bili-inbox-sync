// 把 src/*.html 批量截成 1080×1440 的 PNG，输出到本目录。
// 用法：node 渲染.mjs
// 说明：走 DevTools 协议精确锁定 1080×1440 视口，避免无头窗口默认视口比截图小、底部被裁。
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = join(here, 'src');
const PORT = 9333;

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);

const browser = CANDIDATES.find((path) => existsSync(path));
if (!browser) {
  console.error('没找到 Chrome / Edge，请设置 CHROME_PATH 环境变量');
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const profile = join(tmpdir(), `card-render-${Date.now()}`);
mkdirSync(profile, { recursive: true });

const child = spawn(
  browser,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore', windowsHide: true },
);

async function findPage() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      /* 浏览器还没起来 */
    }
    await sleep(200);
  }
  throw new Error('连不上无头浏览器');
}

const wsUrl = await findPage();
const ws = new WebSocket(wsUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});

let nextId = 0;
const pending = new Map();
const listeners = new Set();

ws.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
    return;
  }
  for (const listener of listeners) listener(message);
});

function send(method, params = {}) {
  const id = (nextId += 1);
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

function once(method) {
  return new Promise((resolve) => {
    const handler = (message) => {
      if (message.method !== method) return;
      listeners.delete(handler);
      resolve(message.params);
    };
    listeners.add(handler);
  });
}

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width: 1080,
  height: 1440,
  deviceScaleFactor: 1,
  mobile: false,
});

const files = readdirSync(srcDir)
  .filter((name) => name.endsWith('.html') && !name.startsWith('_'))
  .sort();

for (const name of files) {
  const html = join(srcDir, name);
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: pathToFileURL(html).href });
  await loaded;
  await sleep(220);

  const probe = await send('Runtime.evaluate', {
    expression: `(() => {
      const card = document.querySelector('.card');
      const kid = card && card.lastElementChild;
      return JSON.stringify({
        vw: innerWidth, vh: innerHeight,
        scroll: card ? card.scrollHeight : 0,
        lastBottom: kid ? Math.round(kid.getBoundingClientRect().bottom) : 0,
      });
    })()`,
    returnByValue: true,
  });
  const info = JSON.parse(probe.result.value);

  const shot = await send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: 1080, height: 1440, scale: 1 },
    captureBeyondViewport: true,
  });
  writeFileSync(join(here, name.replace(/\.html$/, '.png')), Buffer.from(shot.data, 'base64'));

  const overflow = info.scroll > 1440 || info.lastBottom > 1440;
  console.log(
    `${overflow ? 'OVER' : 'OK  '} ${name}  内容高 ${info.scroll}  末元素底 ${info.lastBottom}  视口 ${info.vw}×${info.vh}`,
  );
}

ws.close();
child.kill();
console.log('完成');

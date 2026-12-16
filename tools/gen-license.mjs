#!/usr/bin/env node
// 卖家本地发码脚本（离线，不联网）
// 用法：
//   node tools/gen-license.mjs --type lifetime --count 5
//   node tools/gen-license.mjs --type extra --count 20 --out codes.txt
import { writeFileSync } from 'node:fs';
import { generateLicenseCode } from '../src/quota.mjs';

const args = process.argv.slice(2);
function readFlag(name) {
  const index = args.indexOf(name);
  if (index === -1) return '';
  return args[index + 1] || '';
}

const type = (readFlag('--type') || 'lifetime').toLowerCase();
const count = Math.max(1, Math.min(500, Number(readFlag('--count') || 1)));
const out = readFlag('--out');

if (!['lifetime', 'extra'].includes(type)) {
  console.error('类型只能是 lifetime（永久）或 extra（+100 条）');
  process.exit(1);
}
if (!Number.isFinite(count)) {
  console.error('--count 需要是数字');
  process.exit(1);
}

const label = type === 'lifetime' ? '永久不限量' : '+100 条';
const codes = Array.from({ length: count }, () => generateLicenseCode(type));

if (out) {
  const stamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const lines = [
    `# 授权码批量导出 ${stamp}`,
    `# 类型：${label}（${type}）  数量：${count}`,
    '# 每个码只能在本机激活一次，发出后请自行记录去向',
    '',
    ...codes,
    '',
  ];
  writeFileSync(out, lines.join('\n'), 'utf8');
  console.error(`已写入 ${out}（${count} 个 ${label} 授权码）`);
} else {
  console.error(`# ${label} × ${count}`);
  for (const code of codes) console.log(code);
}

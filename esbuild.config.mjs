import esbuild from 'esbuild';

const watch = process.argv.includes('--watch');

const options = {
  entryPoints: ['src/main.mjs'],
  bundle: true,
  external: ['obsidian', 'electron', 'crypto', 'fs', 'path'],
  format: 'cjs',
  platform: 'node',
  target: 'es2020',
  outfile: 'main.js',
  logLevel: 'info',
  banner: {
    js: '/* 小红书 · B站 同步助手 — 由 src/ 打包生成，请勿直接修改本文件 */',
  },
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
} else {
  await esbuild.build(options);
}

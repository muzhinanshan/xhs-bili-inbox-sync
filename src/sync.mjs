// 同步编排：分页拉取 → 抓详情 → 落媒体 → 写笔记 → 记录增量状态。
import { renderXhsNote, renderBiliNote } from './render.mjs';
import { resolveDateRange, inDateRange } from './date-range.mjs';
import { extFromUrl, joinPath, randomInt, safeFileName, sleep, toIso } from './util.mjs';
import { QuotaExceededError } from './quota.mjs';
import { md5 } from './crypto.mjs';
import { classifyError, withRetry } from './errors.mjs';

const XHS_DIR = {
  bookmark: '收藏',
  like: '点赞',
  post: '我的发布',
};

function randomDelay(settings, platform) {
  const min = platform === 'xhs' ? settings.xhsDelayMin : settings.biliDelayMin;
  const max = platform === 'xhs' ? settings.xhsDelayMax : settings.biliDelayMax;
  return randomInt(Math.min(min, max), Math.max(min, max));
}

function isCancelled(ctx) {
  return typeof ctx.isCancelled === 'function' && ctx.isCancelled();
}

class CancelledError extends Error {
  constructor() {
    super('已停止');
    this.name = 'CancelledError';
  }
}

/** 可中断等待：每 200ms 检查一次停止信号，保证限速间隔也能立刻中止 */
async function waitCancellable(ctx, ms) {
  let left = Math.max(0, Number(ms) || 0);
  while (left > 0) {
    if (isCancelled(ctx)) throw new CancelledError();
    const chunk = Math.min(200, left);
    await sleep(chunk);
    left -= chunk;
  }
  if (isCancelled(ctx)) throw new CancelledError();
}

async function pace(ctx, platform) {
  if (isCancelled(ctx)) throw new CancelledError();
  await waitCancellable(ctx, randomDelay(ctx.settings, platform));
}

function xhsImageUrls(note) {
  const list = note.image_list || note.imageList || [];
  return list
    .map((image) => {
      const info = image.info_list?.[0]?.url || image.infoList?.[0]?.url;
      const direct =
        image.url_default || image.urlDefault || image.urlPre || image.url_pre || image.url || '';
      if (direct) return direct;
      if (info) return info;
      const trace = image.trace_id || image.traceId;
      return trace ? `https://sns-img-bd.xhscdn.com/${trace}` : '';
    })
    .filter(Boolean);
}

function xhsVideoUrl(note) {
  const video = note.video;
  if (!video) return '';
  const key = video.consumer?.origin_video_key || video.consumer?.originVideoKey;
  if (key) return `https://sns-video-bd.xhscdn.com/${key}`;
  const stream = video.media?.stream || {};
  for (const codec of ['h264', 'h265', 'av1']) {
    const list = stream[codec];
    if (Array.isArray(list) && list[0]?.masterUrl) return list[0].masterUrl;
  }
  return '';
}

function refererFor(url) {
  if (/hdslb\.com|bilibili\.com/.test(url)) return 'https://www.bilibili.com/';
  if (/xhscdn\.com|xiaohongshu\.com/.test(url)) return 'https://www.xiaohongshu.com/';
  return undefined;
}

async function downloadBinary(ctx, url) {
  const referer = refererFor(url);
  const response = await ctx.request({
    url,
    method: 'GET',
    headers: referer ? { referer } : {},
  });
  if (response.arrayBuffer) return new Uint8Array(response.arrayBuffer);
  if (response.text) return new TextEncoder().encode(response.text);
  return null;
}

async function saveMedia(ctx, url, targetPath) {
  if (!url) return '';
  if (!ctx.force && (await ctx.vault.exists(targetPath))) return targetPath;
  const maxBytes = Math.max(0, Number(ctx.settings?.maxMediaMB) || 0) * 1024 * 1024;
  try {
    const buffer = await withRetry(() => downloadBinary(ctx, url), {
      retries: 1,
      waitMs: 300,
      onRetry: () => ctx.log(`媒体下载重试：${url}`),
    });
    if (!buffer || buffer.length === 0) return '';
    if (maxBytes > 0 && buffer.length > maxBytes) {
      ctx.log(`媒体超过 ${Math.round(maxBytes / 1024 / 1024)} MB 上限，已跳过：${url}`);
      return '';
    }
    await ctx.vault.mkdirp(targetPath.split('/').slice(0, -1).join('/'));
    await ctx.vault.writeBinary(targetPath, buffer);
    return targetPath;
  } catch (error) {
    ctx.log(`媒体下载失败 ${url}：${error.message}`);
    return '';
  }
}

/** 记录一条失败项，交给上层持久化，供「只重试失败项」使用 */
function recordFailure(ctx, platform, { id, title, url, error }) {
  if (!Array.isArray(ctx.failures)) return null;
  const item = {
    platform,
    id: String(id || ''),
    title: String(title || ''),
    url: String(url || ''),
    kind: classifyError(error),
    message: String(error?.message || error || ''),
    at: new Date().toISOString(),
  };
  ctx.failures.push(item);
  return item;
}

/** 只重试失败项时，用这个集合过滤当前列表 */
function selectedByRetry(ctx, id) {
  if (!ctx.onlyIds) return true;
  if (typeof ctx.onlyIds.has === 'function') return ctx.onlyIds.has(id);
  return true;
}

function makeRecord({ path, title, sourceUpdatedAt, hash }) {
  return {
    path,
    title: String(title || ''),
    sourceUpdatedAt: sourceUpdatedAt || '',
    hash: hash || '',
    syncedAt: new Date().toISOString(),
  };
}

/** 内容指纹：忽略每次都会变化的 syncedAt，只比较真正的内容差异 */
function contentHash(content) {
  return md5(String(content || '').replace(/^syncedAt:.*$/gm, ''));
}

/**
 * 小红书同步
 * @param {object} ctx {settings, state, vault, client, request, log, onProgress, isCancelled, force}
 */
export async function syncXhs(ctx) {
  const { settings, state, client } = ctx;
  const base = joinPath(settings.rootDir, settings.xhsDirName);
  const stats = { created: 0, updated: 0, skipped: 0, failed: 0, filtered: 0, media: 0, total: 0 };
  const range = resolveDateRange(settings);
  if (range) ctx.log(`时间范围：${range.label}（按发布时间，缺省时用列表时间）`);

  const account = await client.getSelfInfo();
  const accountDirName = safeFileName(account.nickname || account.userId, '小红书账号');
  state.xhs = state.xhs || {};

  const scopes = [];
  if (settings.syncXhsBookmarks) scopes.push('bookmark');
  if (settings.syncXhsLikes) scopes.push('like');
  if (settings.syncXhsPosts) scopes.push('post');
  if (scopes.length === 0) return stats;

  let processedSincePause = 0;

  const runPages = async (source) => {
    let cursor = '';
    let hasMore = true;
    let page = 0;
    while (hasMore) {
      if (isCancelled(ctx)) throw new CancelledError();
      const list = source.albumId
        ? await client.listBoardNotes(source.albumId, cursor)
        : source.scope === 'bookmark'
          ? await client.listCollected(account.userId, cursor)
          : source.scope === 'like'
            ? await client.listLiked(account.userId, cursor)
            : await client.listPosted(account.userId, cursor);
      page += 1;
      cursor = list.cursor;
      hasMore = list.hasMore && list.notes.length > 0;
      if (list.notes.length === 0) break;

      for (const item of list.notes) {
        if (isCancelled(ctx)) throw new CancelledError();
        if (!item.noteId) continue;
        if (!selectedByRetry(ctx, item.noteId)) continue;
        stats.total += 1;
        const record = state.xhs[item.noteId];
        const existed = Boolean(record?.path) && (await ctx.vault.exists(record.path));
        if (!ctx.force && record) {
          if (record.filteredAt && !inDateRange(record.filteredAt, range)) {
            stats.filtered += 1;
            ctx.onProgress({ ...stats, message: `超出时间范围，跳过 ${item.noteId}` });
            continue;
          }
          if (existed && !settings.detectUpdates) {
            stats.skipped += 1;
            ctx.onProgress({ ...stats, message: `已存在，跳过 ${item.noteId}` });
            continue;
          }
        }
        if (item.time && !inDateRange(item.time, range)) {
          stats.filtered += 1;
          state.xhs[item.noteId] = { path: '', filteredAt: item.time, syncedAt: new Date().toISOString() };
          ctx.onProgress({ ...stats, message: `超出时间范围，跳过 ${item.noteId}` });
          continue;
        }

        try {
          await pace(ctx, 'xhs');
          const note = await client.getNote(item.noteId, item.xsecToken, item.xsecSource);
          note.note_id = note.note_id || item.noteId;

          const publishedAt = note.time || note.publish_time || note.last_update_time || item.time || 0;
          if (publishedAt && !inDateRange(publishedAt, range)) {
            stats.filtered += 1;
            state.xhs[item.noteId] = { path: '', filteredAt: publishedAt, syncedAt: new Date().toISOString() };
            ctx.onProgress({ ...stats, message: `超出时间范围，跳过 ${item.noteId}` });
            continue;
          }

          const mediaDir = joinPath(base, accountDirName, '媒体', item.noteId);
          const imageUrls = xhsImageUrls(note);
          const images = [];
          for (let index = 0; index < imageUrls.length; index += 1) {
            const target = joinPath(mediaDir, `image-${index + 1}.${extFromUrl(imageUrls[index], 'webp')}`);
            const saved = await saveMedia(ctx, imageUrls[index], target);
            if (saved) images.push(saved);
          }
          stats.media += images.length;

          let videoPath = '';
          if (settings.downloadXhsVideo) {
            const videoUrl = xhsVideoUrl(note);
            const target = joinPath(mediaDir, `video.${extFromUrl(videoUrl, 'mp4')}`);
            videoPath = await saveMedia(ctx, videoUrl, target);
            if (videoPath) stats.media += 1;
          }

          let comments = [];
          if (settings.syncXhsComments) {
            await pace(ctx, 'xhs');
            const commentPage = await client.listComments(item.noteId, item.xsecToken);
            comments = commentPage.comments.slice(0, Math.max(0, settings.xhsCommentLimit));
          }

          const tokened = item.xsecToken
            ? `?xsec_token=${encodeURIComponent(item.xsecToken)}&xsec_source=${encodeURIComponent(item.xsecSource || 'pc_feed')}`
            : '';
          const url = `https://www.xiaohongshu.com/explore/${item.noteId}${tokened}`;

          const { filename, content } = renderXhsNote({
            note,
            sourceType: source.scope,
            account,
            url,
            media: { cover: images[0] || '', images, video: videoPath },
            comments,
          });

          const notePath = joinPath(base, accountDirName, source.dirName, filename);
          const isNew = !record || !record.path;
          if (isNew && ctx.quota && !ctx.quota.unlimited && ctx.quota.remaining <= 0) {
            throw new QuotaExceededError();
          }
          const hash = contentHash(content);
          if (existed && !ctx.force && record.hash === hash && record.path === notePath) {
            stats.skipped += 1;
            ctx.onProgress({ ...stats, message: `内容未变化，跳过 ${filename}` });
            continue;
          }
          if (existed && record.path !== notePath && typeof ctx.vault.remove === 'function') {
            await ctx.vault.remove(record.path);
            ctx.log(`标题变化，已删除旧文件 ${record.path}`);
          }
          await ctx.vault.mkdirp(joinPath(base, accountDirName, source.dirName));
          await ctx.vault.writeText(notePath, content);
          state.xhs[item.noteId] = makeRecord({
            path: notePath,
            title: String(note.title || note.display_title || '').trim(),
            sourceUpdatedAt: toIso(note.last_update_time || note.time || 0),
            hash,
          });
          if (isNew) stats.created += 1;
          else stats.updated += 1;
          if (isNew && ctx.quota) await ctx.quota.consume();
          ctx.onProgress({ ...stats, message: `${isNew ? '已写入' : '已更新'} ${filename}` });
        } catch (error) {
          if (error instanceof CancelledError) throw error;
          if (error instanceof QuotaExceededError) throw error;
          const kind = classifyError(error);
          if (kind === 'auth' || kind === 'captcha' || kind === 'ratelimit') throw error;
          stats.failed += 1;
          recordFailure(ctx, 'xhs', {
            id: item.noteId,
            title: item.title,
            url: `https://www.xiaohongshu.com/explore/${item.noteId}`,
            error,
          });
          ctx.log(`笔记 ${item.noteId} 同步失败（${kind}）：${error.message}`);
          ctx.onProgress({ ...stats, message: `失败 ${item.noteId}` });
        }

        processedSincePause += 1;
        if (processedSincePause >= settings.batchSize) {
          processedSincePause = 0;
          if (settings.batchCooldownMin > 0) {
            const wait = randomInt(settings.batchCooldownMin, Math.max(settings.batchCooldownMin, settings.batchCooldownMax));
            ctx.log(`本批完成，按安全节奏等待 ${wait} 秒`);
            await waitCancellable(ctx, wait * 1000);
          }
        }
      }

      if (page > 200) break;
      await pace(ctx, 'xhs');
    }
  };

  const albumIds = (settings.xhsAlbumIds || []).filter(Boolean);
  if (scopes.includes('bookmark')) {
    if (settings.xhsAlbumNone) {
      ctx.log('已排除全部小红书收藏专辑，跳过收藏同步');
    } else if (albumIds.length) {
      const before = stats.total;
      for (const albumId of albumIds) {
        ctx.log(`按专辑同步：${albumId}`);
        await runPages({ albumId, scope: 'bookmark', dirName: XHS_DIR.bookmark });
      }
      if (stats.total === before) {
        ctx.log('所选专辑没有返回任何笔记，已回退为同步全部收藏');
        await runPages({ scope: 'bookmark', dirName: XHS_DIR.bookmark });
      }
    } else {
      await runPages({ scope: 'bookmark', dirName: XHS_DIR.bookmark });
    }
  }
  if (scopes.includes('like')) await runPages({ scope: 'like', dirName: XHS_DIR.like });
  if (scopes.includes('post')) await runPages({ scope: 'post', dirName: XHS_DIR.post });

  ctx.onProgress({ ...stats, message: '小红书同步完成' });
  return stats;
}

/**
 * B 站同步
 */
export async function syncBili(ctx) {
  const { settings, state, client } = ctx;
  const base = joinPath(settings.rootDir, settings.biliDirName);
  const stats = { created: 0, updated: 0, skipped: 0, failed: 0, filtered: 0, media: 0, total: 0 };
  const range = resolveDateRange(settings);
  if (range) ctx.log(`时间范围：${range.label}（按发布时间，缺省时用收藏时间）`);

  const account = await client.getAccount();
  if (!account.isLogin) throw new Error('B 站未登录：请填写有效的 SESSDATA Cookie');
  const accountDirName = safeFileName(account.uname || String(account.mid), 'B站账号');
  state.bili = state.bili || {};

  const jobs = [];
  if (settings.syncBiliFavorites) {
    if (settings.biliFolderNone) {
      ctx.log('已排除全部 B 站收藏夹，跳过收藏夹同步');
    }
    const folders = settings.biliFolderNone ? [] : await client.listFavFolders(account.mid);
    if (folders.length === 0) {
      ctx.log('账号下没有可同步的收藏夹');
    } else {
      let selected = folders;
      if (settings.biliFolderIds.length) {
        selected = folders.filter(
          (folder) => settings.biliFolderIds.includes(folder.id) || settings.biliFolderIds.includes(folder.fid),
        );
        if (selected.length === 0) {
          ctx.log('所选收藏夹不存在或为空，已回退为同步全部收藏夹');
          selected = folders;
        }
      }
      for (const folder of selected) jobs.push({ type: 'favorite', folder });
    }
  }
  if (settings.syncBiliToView) jobs.push({ type: 'toview' });

  let processedSincePause = 0;

  for (const job of jobs) {
    const folderTitle = job.type === 'toview' ? '稍后再看' : job.folder.title;
    let page = 1;
    let hasMore = true;
    while (hasMore) {
      if (isCancelled(ctx)) throw new CancelledError();
      let items;
      if (job.type === 'toview') {
        items = page === 1 ? await client.listToView() : [];
        hasMore = false;
      } else {
        const result = await client.listFavMedia(job.folder.id, page, 20);
        items = result.items;
        hasMore = result.hasMore;
        page += 1;
      }
      if (items.length === 0) break;

      for (const item of items) {
        if (isCancelled(ctx)) throw new CancelledError();
        if (!item.bvid) {
          stats.failed += 1;
          ctx.log(`收藏项「${item.title || item.id}」不是视频稿件，已跳过`);
          recordFailure(ctx, 'bili', {
            id: item.id,
            title: item.title,
            error: { kind: 'notfound', message: '收藏项不是视频稿件' },
          });
          continue;
        }
        if (!selectedByRetry(ctx, item.bvid)) continue;
        stats.total += 1;
        const record = state.bili[item.bvid];
        const existed = Boolean(record?.path) && (await ctx.vault.exists(record.path));
        if (!ctx.force && record) {
          if (record.filteredAt && !inDateRange(record.filteredAt, range)) {
            stats.filtered += 1;
            ctx.onProgress({ ...stats, message: `超出时间范围，跳过 ${item.bvid}` });
            continue;
          }
          if (existed && !settings.detectUpdates) {
            stats.skipped += 1;
            ctx.onProgress({ ...stats, message: `已存在，跳过 ${item.bvid}` });
            continue;
          }
        }

        const itemTime = item.pubtime || item.favTime || 0;
        if (itemTime && !inDateRange(itemTime, range)) {
          stats.filtered += 1;
          state.bili[item.bvid] = { path: '', filteredAt: itemTime, syncedAt: new Date().toISOString() };
          ctx.onProgress({ ...stats, message: `超出时间范围，跳过 ${item.bvid}` });
          continue;
        }

        try {
          await pace(ctx, 'bili');
          const video = await client.getVideo(item.bvid);
          video.bvid = video.bvid || item.bvid;

          const mediaDir = joinPath(base, accountDirName, '媒体', item.bvid);
          const coverUrl = video.cover || item.cover;
          const cover = await saveMedia(
            ctx,
            coverUrl,
            joinPath(mediaDir, `cover.${extFromUrl(coverUrl, 'jpg')}`),
          );
          if (cover) stats.media += 1;

          let subtitle = '';
          if (settings.syncBiliSubtitle) {
            try {
              await pace(ctx, 'bili');
              subtitle = await client.getSubtitleText(video);
            } catch (error) {
              ctx.log(`字幕获取失败 ${item.bvid}：${error.message}`);
            }
          }

          const url = item.shortLink || video.url || `https://www.bilibili.com/video/${item.bvid}`;
          const { filename, content } = renderBiliNote({
            video,
            sourceType: job.type,
            account,
            folder: folderTitle,
            url,
            media: { cover },
            subtitle,
            favTime: item.favTime,
          });

          const notePath = joinPath(base, accountDirName, safeFileName(folderTitle, '收藏夹'), filename);
          const isNew = !record || !record.path;
          if (isNew && ctx.quota && !ctx.quota.unlimited && ctx.quota.remaining <= 0) {
            throw new QuotaExceededError();
          }
          const hash = contentHash(content);
          if (existed && !ctx.force && record.hash === hash && record.path === notePath) {
            stats.skipped += 1;
            ctx.onProgress({ ...stats, message: `内容未变化，跳过 ${filename}` });
            continue;
          }
          if (existed && record.path !== notePath && typeof ctx.vault.remove === 'function') {
            await ctx.vault.remove(record.path);
            ctx.log(`标题变化，已删除旧文件 ${record.path}`);
          }
          await ctx.vault.mkdirp(joinPath(base, accountDirName, safeFileName(folderTitle, '收藏夹')));
          await ctx.vault.writeText(notePath, content);
          state.bili[item.bvid] = makeRecord({
            path: notePath,
            title: String(video.title || '').trim(),
            sourceUpdatedAt: toIso(video.pubdate || 0),
            hash,
          });
          if (isNew) stats.created += 1;
          else stats.updated += 1;
          if (isNew && ctx.quota) await ctx.quota.consume();
          ctx.onProgress({ ...stats, message: `${isNew ? '已写入' : '已更新'} ${filename}` });
        } catch (error) {
          if (error instanceof CancelledError) throw error;
          if (error instanceof QuotaExceededError) throw error;
          const kind = classifyError(error);
          if (kind === 'auth' || kind === 'captcha' || kind === 'ratelimit') throw error;
          stats.failed += 1;
          recordFailure(ctx, 'bili', {
            id: item.bvid,
            title: item.title,
            url: `https://www.bilibili.com/video/${item.bvid}`,
            error,
          });
          ctx.log(`视频 ${item.bvid} 同步失败（${kind}）：${error.message}`);
          ctx.onProgress({ ...stats, message: `失败 ${item.bvid}` });
        }

        processedSincePause += 1;
        if (processedSincePause >= settings.batchSize) {
          processedSincePause = 0;
          if (settings.batchCooldownMin > 0) {
            const wait = randomInt(settings.batchCooldownMin, Math.max(settings.batchCooldownMin, settings.batchCooldownMax));
            ctx.log(`本批完成，按安全节奏等待 ${wait} 秒`);
            await waitCancellable(ctx, wait * 1000);
          }
        }
      }

      if (job.type !== 'toview') await pace(ctx, 'bili');
    }
  }

  ctx.onProgress({ ...stats, message: 'B 站同步完成' });
  return stats;
}

export { CancelledError, waitCancellable };

// Markdown 渲染：frontmatter 字段与正文模板，供 Obsidian Dataview / Bases 直接使用。
import { parseCount, safeFileName, safeTag, secondsToClock, toIso } from './util.mjs';

const XHS_TYPE_LABEL = {
  bookmark: '收藏',
  like: '点赞',
  post: '我的发布',
};

const BILI_TYPE_LABEL = {
  favorite: '收藏',
  toview: '稍后再看',
};

function yamlScalar(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) {
    return `[${value.map((item) => yamlScalar(item)).join(', ')}]`;
  }
  return JSON.stringify(String(value ?? ''));
}

export function frontmatter(entries) {
  const lines = ['---'];
  for (const [key, value] of entries) {
    if (value === undefined || value === null || value === '') continue;
    lines.push(`${key}: ${yamlScalar(value)}`);
  }
  lines.push('---');
  return lines.join('\n');
}

function typeLabel(map, key) {
  return map[key] || key || '';
}

/**
 * @param {{note: object, sourceType: string, account: object, url: string, media: object, comments?: Array}} input
 */
export function renderXhsNote({ note, sourceType, account, url, media, comments = [] }) {
  const noteId = note.note_id || note.noteId || '';
  const title = String(note.title || note.display_title || '').trim() || '无标题笔记';
  const interact = note.interact_info || note.interactInfo || {};
  const tags = Array.isArray(note.tag_list) ? note.tag_list.map((tag) => tag.name || tag) : [];
  const topics = tags.map((tag) => safeTag(tag)).filter(Boolean);
  const noteType = note.type === 'video' ? 'video' : 'normal';
  const images = media.images || [];

  const fm = frontmatter([
    ['sourcePlatform', 'xhs'],
    ['sourceType', sourceType],
    ['sourceId', noteId],
    ['accountId', account.userId],
    ['accountName', account.nickname],
    ['title', title],
    ['author', note.user?.nickname || note.user?.nick_name || ''],
    ['authorId', note.user?.user_id || note.user?.userId || ''],
    ['tags', ['xhs', sourceType, ...topics].filter(Boolean)],
    ['noteType', noteType],
    ['url', url],
    ['liked', parseCount(interact.liked_count ?? interact.likedCount)],
    ['collected', parseCount(interact.collected_count ?? interact.collectedCount)],
    ['comment', parseCount(interact.comment_count ?? interact.commentCount)],
    ['share', parseCount(interact.share_count ?? interact.shareCount)],
    ['publishedAt', toIso(note.time)],
    ['syncedAt', new Date().toISOString()],
  ]);

  const body = [];
  body.push(`# ${title}`, '');
  if (media.cover) body.push(`![[${media.cover}]]`, '');
  if (note.desc) body.push(note.desc.trim(), '');

  if (images.length > 1) {
    body.push('## 图片', '');
    for (const image of images) body.push(`![[${image}]]`);
    body.push('');
  }

  if (media.video) {
    body.push('## 视频', '', `![[${media.video}]]`, '');
  }

  if (topics.length) {
    body.push(topics.map((tag) => `#${tag}`).join(' '), '');
  }

  if (comments.length) {
    body.push(`> [!quote]- 评论（前 ${comments.length} 条）`);
    for (const comment of comments) {
      const user = comment.user_info?.nickname || comment.userInfo?.nickname || '匿名用户';
      const likeCount = parseCount(comment.like_count ?? comment.likeCount);
      const when = toIso(comment.create_time ?? comment.createTime);
      const datePart = when ? ` · ${when.slice(0, 10)}` : '';
      body.push(`> **${user}**（❤ ${likeCount}）${datePart}`);
      const content = String(comment.content || '').trim().replace(/\n+/g, '\n> ');
      if (content) body.push(`> ${content}`);
      const replies = Array.isArray(comment.sub_comments) ? comment.sub_comments.slice(0, 3) : [];
      for (const reply of replies) {
        const replyUser = reply.user_info?.nickname || '匿名用户';
        const replyText = String(reply.content || '').trim().replace(/\n+/g, ' ');
        if (replyText) body.push(`> > **${replyUser}**：${replyText}`);
      }
      body.push('>');
    }
    body.push('');
  }

  body.push('---', `[在小红书查看原文](${url})`, '');

  return {
    filename: `${safeFileName(title)} - ${noteId}.md`,
    content: `${fm}\n\n${body.join('\n')}`,
  };
}

/**
 * @param {{video: object, sourceType: string, account: object, folder?: string, url: string,
 *          media: object, subtitle?: string, favTime?: number}} input
 */
export function renderBiliNote({ video, sourceType, account, folder, url, media, subtitle = '', favTime = 0 }) {
  const bvid = video.bvid || '';
  const title = String(video.title || '').trim() || '无标题视频';
  const stat = video.stat || {};

  const fm = frontmatter([
    ['sourcePlatform', 'bilibili'],
    ['sourceType', sourceType],
    ['sourceId', bvid],
    ['accountId', String(account.mid || '')],
    ['accountName', account.uname || 'B站账号'],
    ['title', title],
    ['author', video.owner?.name || ''],
    ['authorId', String(video.owner?.mid || '')],
    ['folder', folder || ''],
    ['tags', ['bilibili', sourceType, safeTag(video.tname)].filter(Boolean)],
    ['category', video.tname || ''],
    ['url', url],
    ['duration', secondsToClock(video.duration)],
    ['durationSeconds', Number(video.duration) || 0],
    ['play', Number(stat.view) || 0],
    ['danmaku', Number(stat.danmaku) || 0],
    ['like', Number(stat.like) || 0],
    ['coin', Number(stat.coin) || 0],
    ['favorite', Number(stat.favorite) || 0],
    ['reply', Number(stat.reply) || 0],
    ['publishedAt', toIso(video.pubdate)],
    ['favAt', toIso(favTime)],
    ['syncedAt', new Date().toISOString()],
  ]);

  const body = [];
  body.push(`# ${title}`, '');
  if (media.cover) body.push(`![[${media.cover}]]`, '');
  body.push(
    '- UP 主：' + (video.owner?.name || '未知'),
    `- 时长：${secondsToClock(video.duration)}`,
    `- 发布时间：${toIso(video.pubdate).slice(0, 10) || '未知'}`,
    `- 原文：[在 B 站观看](${url})`,
    '',
  );

  if (video.desc) {
    body.push('## 简介', '', video.desc.trim(), '');
  }

  if (subtitle) {
    body.push('## 字幕', '', '> [!quote]- 字幕全文');
    for (const line of subtitle.split('\n')) body.push(`> ${line}`);
    body.push('');
  }

  return {
    filename: `${safeFileName(title)} - ${bvid}.md`,
    content: `${fm}\n\n${body.join('\n')}`,
  };
}

export { XHS_TYPE_LABEL, BILI_TYPE_LABEL };

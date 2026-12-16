import test from 'node:test';
import assert from 'node:assert/strict';
import { renderXhsNote, renderBiliNote } from '../src/render.mjs';

const account = { userId: 'acc1', nickname: 'Alice' };

test('小红书笔记包含完整 frontmatter 与媒体引用', () => {
  const note = {
    note_id: '65f0abcd',
    title: '灵感卡片整理法',
    desc: '把碎片想法写成卡片。',
    type: 'normal',
    user: { nickname: 'creator', user_id: 'creator1' },
    tag_list: [{ name: '知识管理' }, { name: 'Obsidian 教程' }],
    interact_info: { liked_count: '1.2万', collected_count: '340', comment_count: '12', share_count: '8' },
    time: 1765000000000,
  };
  const { filename, content } = renderXhsNote({
    note,
    sourceType: 'bookmark',
    account,
    url: 'https://www.xiaohongshu.com/explore/65f0abcd',
    media: {
      cover: '内容同步/小红书/Alice/媒体/65f0abcd/image-1.webp',
      images: ['内容同步/小红书/Alice/媒体/65f0abcd/image-1.webp'],
    },
    comments: [
      {
        content: '收藏了',
        like_count: '12',
        create_time: 1765000000000,
        user_info: { nickname: '小明' },
        sub_comments: [{ content: '同感', user_info: { nickname: '小红' } }],
      },
    ],
  });

  assert.equal(filename, '灵感卡片整理法 - 65f0abcd.md');
  assert.match(content, /^---\n/);
  assert.match(content, /sourcePlatform: "xhs"/);
  assert.match(content, /sourceType: "bookmark"/);
  assert.match(content, /liked: 12000/);
  assert.match(content, /collected: 340/);
  assert.match(content, /tags: \["xhs", "bookmark", "知识管理", "obsidian-教程"\]/);
  assert.match(content, /!\[\[内容同步\/小红书\/Alice\/媒体\/65f0abcd\/image-1\.webp\]\]/);
  assert.match(content, /#知识管理/);
  assert.match(content, /> \[!quote\]- 评论（前 1 条）/);
  assert.match(content, /> \*\*小明\*\*（❤ 12）/);
  assert.match(content, /\[在小红书查看原文\]\(https:\/\/www\.xiaohongshu\.com\/explore\/65f0abcd\)/);
});

test('B 站笔记写入时长、互动数据和字幕', () => {
  const video = {
    bvid: 'BV1xx411c7mD',
    title: '个人 AI 知识库搭建',
    desc: '教程简介',
    cover: '内容同步/B站/某某/媒体/BV1xx411c7mD/cover.jpg',
    duration: 492,
    tname: '软件',
    owner: { mid: 10347163, name: '坦丁' },
    stat: { view: 12345, danmaku: 67, reply: 8, favorite: 90, coin: 12, share: 4, like: 88 },
    pubdate: 1765000000,
  };
  const { filename, content } = renderBiliNote({
    video,
    sourceType: 'favorite',
    account: { mid: 1, uname: '我' },
    folder: '知识管理',
    url: 'https://www.bilibili.com/video/BV1xx411c7mD',
    media: { cover: video.cover },
    subtitle: '第一行字幕\n第二行字幕',
    favTime: 1765000000000,
  });

  assert.equal(filename, '个人 AI 知识库搭建 - BV1xx411c7mD.md');
  assert.match(content, /sourcePlatform: "bilibili"/);
  assert.match(content, /duration: "8:12"/);
  assert.match(content, /durationSeconds: 492/);
  assert.match(content, /folder: "知识管理"/);
  assert.match(content, /tags: \["bilibili", "favorite", "软件"\]/);
  assert.match(content, /## 字幕/);
  assert.match(content, /> 第一行字幕/);
});

test('空标题与非法字符会被兜底处理', () => {
  const { filename } = renderXhsNote({
    note: { note_id: 'abc', title: '  ', desc: '', type: 'normal' },
    sourceType: 'like',
    account,
    url: 'https://example.com',
    media: {},
  });
  assert.equal(filename, '无标题笔记 - abc.md');
});

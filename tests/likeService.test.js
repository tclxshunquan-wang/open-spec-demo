import { test } from 'node:test';
import assert from 'node:assert';
import { initDatabase } from '../src/config/database.js';
import {
  getLikesCount,
  hasUserLiked,
  likeArticle,
  unlikeArticle,
  checkRateLimit
} from '../src/services/likeService.js';
import { normalizeUserId, validateAndNormalizeUserId, isValidUserId } from '../src/utils/userId.js';

test('Like service tests', async (t) => {
  // 初始化数据库
  await initDatabase();

  const userId = '0000000000000001'; // 16字符字符串格式
  const articleId = 1;

  await t.test('初始点赞数应为0', async () => {
    const count = await getLikesCount(articleId);
    assert.strictEqual(count, 0);
  });

  await t.test('用户未点赞', async () => {
    const liked = await hasUserLiked(userId, articleId);
    assert.strictEqual(liked, false);
  });

  await t.test('点赞文章', async () => {
    const count = await likeArticle(userId, articleId);
    assert.strictEqual(count, 1);
    
    const liked = await hasUserLiked(userId, articleId);
    assert.strictEqual(liked, true);
  });

  await t.test('重复点赞应失败', async () => {
    try {
      await likeArticle(userId, articleId);
      assert.fail('应该抛出错误');
    } catch (error) {
      assert.ok(error.message.includes('already liked'));
    }
  });

  await t.test('取消点赞', async () => {
    const count = await unlikeArticle(userId, articleId);
    assert.strictEqual(count, 0);
    
    const liked = await hasUserLiked(userId, articleId);
    assert.strictEqual(liked, false);
  });

  await t.test('限流检查', async () => {
    const allowed1 = await checkRateLimit(userId);
    assert.strictEqual(allowed1, true);
    
    // 第二次应该被限流
    const allowed2 = await checkRateLimit(userId);
    assert.strictEqual(allowed2, false);
  });
});

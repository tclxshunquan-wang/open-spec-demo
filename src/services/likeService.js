import { dbRun, dbGet, dbAll } from '../config/database.js';
import redis from '../config/redis.js';

const CACHE_TTL = 3600; // 1小时
const RATE_LIMIT_WINDOW = 1; // 1秒

/**
 * 获取文章点赞数（优先从Redis缓存）
 */
export async function getLikesCount(articleId) {
  const cacheKey = `article:likes:${articleId}`;
  
  try {
    // 尝试从Redis获取
    const cached = await redis.get(cacheKey);
    if (cached !== null) {
      return parseInt(cached, 10);
    }
  } catch (error) {
    console.error('Redis get error:', error);
  }

  // 缓存未命中，从数据库查询
  const result = await dbGet(
    'SELECT COUNT(*) as count FROM article_likes WHERE article_id = ?',
    [articleId]
  );
  
  const count = result?.count || 0;

  // 回写Redis缓存
  try {
    await redis.setex(cacheKey, CACHE_TTL, count);
  } catch (error) {
    console.error('Redis set error:', error);
  }

  return count;
}

/**
 * 检查用户是否已点赞
 * @param {string} userId - 16字符字符串格式的用户ID
 * @param {number} articleId - 文章ID
 */
export async function hasUserLiked(userId, articleId) {
  // userId已经是16字符字符串（由认证中间件标准化）
  const result = await dbGet(
    'SELECT id FROM article_likes WHERE user_id = ? AND article_id = ?',
    [userId, articleId]
  );
  return !!result;
}

/**
 * 点赞文章
 * @param {string} userId - 16字符字符串格式的用户ID
 * @param {number} articleId - 文章ID
 */
export async function likeArticle(userId, articleId) {
  const cacheKey = `article:likes:${articleId}`;
  
  try {
    // 先检查是否已点赞（应用层检查）
    const alreadyLiked = await hasUserLiked(userId, articleId);
    if (alreadyLiked) {
      throw new Error('User has already liked this article');
    }

    // 插入点赞记录（数据库唯一约束作为兜底）
    await dbRun(
      'INSERT INTO article_likes (user_id, article_id) VALUES (?, ?)',
      [userId, articleId]
    );

    // 更新Redis缓存
    try {
      const currentCount = await getLikesCount(articleId);
      await redis.setex(cacheKey, CACHE_TTL, currentCount);
    } catch (error) {
      console.error('Redis update error:', error);
      // 缓存更新失败不影响主流程，但需要失效缓存
      await redis.del(cacheKey);
    }

    return await getLikesCount(articleId);
  } catch (error) {
    // 如果是唯一约束冲突，说明重复点赞
    if (error.message.includes('UNIQUE constraint')) {
      throw new Error('User has already liked this article');
    }
    throw error;
  }
}

/**
 * 取消点赞
 * @param {string} userId - 16字符字符串格式的用户ID
 * @param {number} articleId - 文章ID
 */
export async function unlikeArticle(userId, articleId) {
  const cacheKey = `article:likes:${articleId}`;
  
  // 删除点赞记录
  const result = await dbRun(
    'DELETE FROM article_likes WHERE user_id = ? AND article_id = ?',
    [userId, articleId]
  );

  if (result.changes === 0) {
    throw new Error('Like record not found');
  }

  // 失效缓存，强制下次从数据库重新加载
  try {
    await redis.del(cacheKey);
  } catch (error) {
    console.error('Redis delete error:', error);
  }

  return await getLikesCount(articleId);
}

/**
 * 检查限流
 * @param {string} userId - 16字符字符串格式的用户ID
 */
export async function checkRateLimit(userId) {
  // userId已经是16字符字符串，直接用于Redis键
  const rateLimitKey = `rate_limit:like:${userId}`;
  
  try {
    const current = await redis.incr(rateLimitKey);
    
    if (current === 1) {
      // 第一次请求，设置过期时间
      await redis.expire(rateLimitKey, RATE_LIMIT_WINDOW);
    }

    if (current > 1) {
      // 超过限流阈值
      return false;
    }

    return true;
  } catch (error) {
    console.error('Rate limit check error:', error);
    // Redis错误时允许通过，避免影响正常用户
    return true;
  }
}

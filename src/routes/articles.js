import express from 'express';
import {
  getLikesCount,
  hasUserLiked,
  likeArticle,
  unlikeArticle
} from '../services/likeService.js';
import { authenticate } from '../middleware/auth.js';
import { likeRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * POST /api/articles/:id/like
 * 点赞文章
 */
router.post('/:id/like', authenticate, likeRateLimiter, async (req, res) => {
  try {
    const articleId = parseInt(req.params.id, 10);
    const userId = req.userId;

    const likesCount = await likeArticle(userId, articleId);

    res.json({
      success: true,
      likesCount
    });
  } catch (error) {
    if (error.message.includes('already liked')) {
      return res.status(409).json({
        success: false,
        error: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/articles/:id/like
 * 取消点赞
 */
router.delete('/:id/like', authenticate, async (req, res) => {
  try {
    const articleId = parseInt(req.params.id, 10);
    const userId = req.userId;

    const likesCount = await unlikeArticle(userId, articleId);

    res.json({
      success: true,
      likesCount
    });
  } catch (error) {
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/articles/:id/like-status
 * 查询点赞状态
 */
router.get('/:id/like-status', authenticate, async (req, res) => {
  try {
    const articleId = parseInt(req.params.id, 10);
    const userId = req.userId;

    const [liked, likesCount] = await Promise.all([
      hasUserLiked(userId, articleId),
      getLikesCount(articleId)
    ]);

    res.json({
      liked,
      likesCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/articles/:id/likes-count
 * 获取点赞数（无需认证）
 */
router.get('/:id/likes-count', async (req, res) => {
  try {
    const articleId = parseInt(req.params.id, 10);
    const likesCount = await getLikesCount(articleId);

    res.json({
      likesCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

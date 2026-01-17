import { checkRateLimit } from '../services/likeService.js';

/**
 * 点赞限流中间件
 */
export async function likeRateLimiter(req, res, next) {
  const userId = req.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  const allowed = await checkRateLimit(userId);
  
  if (!allowed) {
    return res.status(429).json({
      success: false,
      error: 'Rate limit exceeded. Please wait 1 second before liking again.'
    });
  }

  next();
}

import { validateAndNormalizeUserId } from '../utils/userId.js';

/**
 * 简单的认证中间件（演示用）
 * 实际项目中应使用JWT或其他认证机制
 * 
 * 支持两种格式（过渡期）：
 * - 16字符字符串（推荐）
 * - 整数（已废弃，自动转换为16字符）
 */
export function authenticate(req, res, next) {
  // 从请求头获取用户ID（演示用，实际应从token解析）
  const userIdHeader = req.headers['x-user-id'];
  
  if (!userIdHeader) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  try {
    // 尝试解析为整数（过渡期兼容）
    const parsedInt = parseInt(userIdHeader, 10);
    const userId = (!isNaN(parsedInt) && userIdHeader === parsedInt.toString()) 
      ? parsedInt  // 纯整数格式
      : userIdHeader;  // 字符串格式
    
    // 验证并标准化为16字符字符串
    req.userId = validateAndNormalizeUserId(userId);
    next();
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: `Invalid user ID format: ${error.message}. Expected 16-character alphanumeric string or positive integer.`
    });
  }
}

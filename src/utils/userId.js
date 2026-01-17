/**
 * 用户ID工具函数
 * 支持16字符固定长度字符串格式的用户ID
 */

const USER_ID_LENGTH = 16;
const USER_ID_REGEX = /^[a-zA-Z0-9]{16}$/;

/**
 * 验证用户ID格式
 * @param {string|number} userId - 用户ID
 * @returns {boolean} 是否为有效格式
 */
export function isValidUserId(userId) {
  if (typeof userId === 'number') {
    // 数字类型在过渡期允许，会自动转换
    return Number.isInteger(userId) && userId > 0;
  }
  
  if (typeof userId !== 'string') {
    return false;
  }
  
  // 16字符，仅包含字母和数字
  return USER_ID_REGEX.test(userId);
}

/**
 * 将用户ID标准化为16字符字符串
 * 支持整数和字符串格式
 * @param {string|number} userId - 用户ID（整数或字符串）
 * @returns {string} 16字符字符串格式的用户ID
 */
export function normalizeUserId(userId) {
  if (typeof userId === 'number') {
    // 整数转16字符字符串（左侧补零）
    return userId.toString().padStart(USER_ID_LENGTH, '0');
  }
  
  if (typeof userId === 'string') {
    // 如果已经是16字符，直接返回
    if (userId.length === USER_ID_LENGTH && USER_ID_REGEX.test(userId)) {
      return userId;
    }
    
    // 如果是纯数字字符串，转换为整数再补零
    const num = parseInt(userId, 10);
    if (!isNaN(num) && num > 0) {
      return num.toString().padStart(USER_ID_LENGTH, '0');
    }
  }
  
  throw new Error(`Invalid user ID format: ${userId}. Must be 16 characters alphanumeric string or integer.`);
}

/**
 * 验证并标准化用户ID
 * @param {string|number} userId - 用户ID
 * @returns {string} 标准化后的16字符用户ID
 * @throws {Error} 如果格式无效
 */
export function validateAndNormalizeUserId(userId) {
  if (!isValidUserId(userId)) {
    throw new Error(`Invalid user ID format: ${userId}. Expected 16-character alphanumeric string or positive integer.`);
  }
  
  return normalizeUserId(userId);
}

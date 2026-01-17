import { test } from 'node:test';
import assert from 'node:assert';
import {
  normalizeUserId,
  validateAndNormalizeUserId,
  isValidUserId
} from '../src/utils/userId.js';

test('User ID utility tests', async (t) => {
  await t.test('整数转16字符字符串', async () => {
    const result = normalizeUserId(1);
    assert.strictEqual(result, '0000000000000001');
    assert.strictEqual(result.length, 16);
  });

  await t.test('大整数转16字符字符串', async () => {
    const result = normalizeUserId(123456789);
    assert.strictEqual(result, '0000000123456789');
    assert.strictEqual(result.length, 16);
  });

  await t.test('16字符字符串保持不变', async () => {
    const input = 'abc123def456ghi7';
    const result = normalizeUserId(input);
    assert.strictEqual(result, input);
  });

  await t.test('纯数字字符串转整数再补零', async () => {
    const result = normalizeUserId('123');
    assert.strictEqual(result, '0000000000000123');
  });

  await t.test('验证有效整数用户ID', async () => {
    assert.strictEqual(isValidUserId(1), true);
    assert.strictEqual(isValidUserId(123), true);
    assert.strictEqual(isValidUserId(0), false);
    assert.strictEqual(isValidUserId(-1), false);
  });

  await t.test('验证有效16字符字符串用户ID', async () => {
    assert.strictEqual(isValidUserId('0000000000000001'), true);
    assert.strictEqual(isValidUserId('abc123def456ghi7'), true);
    assert.strictEqual(isValidUserId('ABC123DEF456GHI7'), true);
    assert.strictEqual(isValidUserId('123'), false); // 长度不足
    assert.strictEqual(isValidUserId('00000000000000001'), false); // 长度超过
    assert.strictEqual(isValidUserId('abc123def456ghi!'), false); // 包含特殊字符
  });

  await t.test('验证并标准化整数用户ID', async () => {
    const result = validateAndNormalizeUserId(1);
    assert.strictEqual(result, '0000000000000001');
  });

  await t.test('验证并标准化16字符字符串用户ID', async () => {
    const result = validateAndNormalizeUserId('abc123def456ghi7');
    assert.strictEqual(result, 'abc123def456ghi7');
  });

  await t.test('无效格式抛出错误', async () => {
    try {
      validateAndNormalizeUserId('invalid');
      assert.fail('应该抛出错误');
    } catch (error) {
      assert.ok(error.message.includes('Invalid user ID format'));
    }
  });

  await t.test('空字符串抛出错误', async () => {
    try {
      validateAndNormalizeUserId('');
      assert.fail('应该抛出错误');
    } catch (error) {
      assert.ok(error.message.includes('Invalid user ID format'));
    }
  });
});

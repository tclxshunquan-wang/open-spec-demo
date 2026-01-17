import { test } from 'node:test';
import assert from 'node:assert';
import { dbRun, dbGet, dbAll } from '../src/config/database.js';
import { normalizeUserId } from '../src/utils/userId.js';

test('User ID migration tests', async (t) => {
  await t.test('整数转16字符字符串转换', async () => {
    // 测试各种整数转换
    assert.strictEqual(normalizeUserId(1), '0000000000000001');
    assert.strictEqual(normalizeUserId(123), '0000000000000123');
    assert.strictEqual(normalizeUserId(9999999999999999), '9999999999999999');
  });

  await t.test('数据迁移逻辑验证', async () => {
    // 模拟迁移：整数ID列表
    const integerIds = [1, 2, 100, 12345];
    const migratedIds = integerIds.map(id => normalizeUserId(id));
    
    // 验证所有ID都是16字符
    migratedIds.forEach(id => {
      assert.strictEqual(id.length, 16);
      assert.ok(/^[0-9]{16}$/.test(id));
    });
    
    // 验证转换可逆性（通过补零规则）
    assert.strictEqual(migratedIds[0], '0000000000000001');
    assert.strictEqual(migratedIds[1], '0000000000000002');
    assert.strictEqual(migratedIds[2], '0000000000000100');
    assert.strictEqual(migratedIds[3], '0000000000012345');
  });
});

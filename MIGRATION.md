# 用户ID格式迁移指南

## 概述

系统已从整数类型的用户ID迁移到16字符固定长度字符串格式。本文档提供迁移步骤和注意事项。

## 变更说明

### 旧格式（已废弃）
- 类型：整数（INTEGER）
- 示例：`1`, `123`, `999999`

### 新格式（推荐）
- 类型：16字符字母数字字符串
- 示例：`0000000000000001`, `abc123def456ghi7`
- 字符集：`[a-zA-Z0-9]`
- 长度：固定16字符

### 转换规则
整数ID会自动转换为16字符字符串（左侧补零）：
- `1` → `0000000000000001`
- `123` → `0000000000000123`
- `999999` → `0000000000999999`

## 迁移步骤

### 1. 数据库迁移

运行迁移脚本：

```bash
node src/migrations/migrate-user-id.js
```

迁移脚本会：
1. 创建临时列 `user_id_new`
2. 将所有整数用户ID转换为16字符字符串
3. 删除旧列并重命名新列
4. 重建索引

### 2. 代码更新

所有代码已更新以支持新格式：
- 认证中间件：自动转换整数为16字符字符串
- 服务层：使用字符串类型用户ID
- 前端：支持16字符字符串输入

### 3. API调用更新

#### 推荐方式（16字符字符串）
```bash
curl -X POST http://localhost:3000/api/articles/1/like \
  -H "X-User-Id: 0000000000000001"
```

#### 过渡期支持（整数，已废弃）
```bash
curl -X POST http://localhost:3000/api/articles/1/like \
  -H "X-User-Id: 1"
```

## 兼容性

### 过渡期支持
- 系统同时接受整数和16字符字符串格式
- 整数会自动转换为16字符字符串
- 建议尽快迁移到新格式

### 未来版本
- 整数格式支持将在未来版本中移除
- 仅支持16字符字符串格式

## 验证

### 验证用户ID格式
```javascript
import { isValidUserId, normalizeUserId } from './src/utils/userId.js';

// 验证格式
isValidUserId('0000000000000001'); // true
isValidUserId(1); // true (过渡期)
isValidUserId('invalid'); // false

// 标准化
normalizeUserId(1); // '0000000000000001'
normalizeUserId('abc123def456ghi7'); // 'abc123def456ghi7'
```

### 验证数据库迁移
```sql
-- 检查user_id列类型
PRAGMA table_info(article_likes);

-- 检查数据格式
SELECT user_id, LENGTH(user_id) as length 
FROM article_likes 
LIMIT 10;
```

## 回滚

如果需要回滚到整数格式：

1. 恢复数据库备份
2. 使用旧版本代码
3. 联系开发团队获取回滚脚本

## 常见问题

### Q: 我的用户ID是UUID，如何转换为16字符？
A: 可以使用UUID的前16个字符，或使用其他转换策略（如哈希）。

### Q: 整数ID转换后如何还原？
A: 去除前导零即可：`0000000000000001` → `1`

### Q: 16字符不够用怎么办？
A: 当前固定16字符。如需更长格式，需要新的变更提案。

## 支持

如有问题，请联系开发团队或查看：
- API文档：`API.md`
- 部署文档：`DEPLOYMENT.md`

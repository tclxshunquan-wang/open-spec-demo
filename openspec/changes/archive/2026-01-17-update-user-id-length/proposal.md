# Change: 变更用户ID长度为16字符

## Why
当前系统使用整数类型的用户ID，限制了系统的扩展性和兼容性。将用户ID改为固定长度16字符的字符串类型，可以支持更多类型的用户标识符（如UUID、雪花ID等），提高系统的灵活性和可扩展性。

## What Changes
- 将用户ID数据类型从整数（INTEGER）改为固定长度16字符的字符串（VARCHAR(16)或TEXT）
- 更新数据库表结构，修改 `article_likes` 表中的 `user_id` 字段类型
- 更新所有使用用户ID的代码逻辑，从整数解析改为字符串处理
- 更新认证中间件，支持16字符字符串格式的用户ID
- 更新Redis限流键格式，适配字符串类型的用户ID
- 更新前端代码，支持16字符用户ID输入

**BREAKING**: 这是一个破坏性变更，需要数据库迁移和代码更新。

## Impact
- Affected specs: `user-identity` (新增能力), `article-likes` (修改现有能力)
- Affected code: 
  - 数据库表结构（`article_likes.user_id`）
  - 认证中间件（`src/middleware/auth.js`）
  - 点赞服务（`src/services/likeService.js`）
  - 限流中间件（`src/middleware/rateLimiter.js`）
  - 路由处理（`src/routes/articles.js`）
  - 前端页面（`public/index.html`）
  - 测试文件（`tests/likeService.test.js`）

## Risks
- **数据迁移风险**
  - **风险**: 现有整数类型的用户ID数据需要转换为16字符字符串格式
  - **缓解措施**: 创建数据迁移脚本，将现有整数ID转换为固定长度16字符的字符串（左侧补零或使用其他转换策略）

- **兼容性问题**
  - **风险**: API调用方可能仍在使用整数类型的用户ID
  - **缓解措施**: 提供过渡期支持，同时接受整数和字符串格式，逐步迁移；更新API文档明确新的格式要求

- **性能影响**
  - **风险**: 字符串类型可能比整数类型占用更多存储空间和索引开销
  - **缓解措施**: 使用固定长度16字符，避免变长字符串的性能问题；评估索引性能影响

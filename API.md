# API 文档

## 文章点赞 API

### 1. 点赞文章

**端点**: `POST /api/articles/:id/like`

**认证**: 需要（通过 `X-User-Id` 请求头）

**用户ID格式**: 
- **推荐**: 16字符字母数字字符串（如 `0000000000000001` 或 `abc123def456ghi7`）
- **过渡期支持**: 整数格式（如 `1`），系统会自动转换为16字符字符串
- **已废弃**: 整数格式将在未来版本中移除，请尽快迁移到16字符字符串格式

**限流**: 用户级别，1秒内只能点赞1次

**请求示例**:
```bash
# 使用16字符字符串（推荐）
curl -X POST http://localhost:3000/api/articles/1/like \
  -H "X-User-Id: 0000000000000001" \
  -H "Content-Type: application/json"

# 使用整数格式（过渡期支持，已废弃）
curl -X POST http://localhost:3000/api/articles/1/like \
  -H "X-User-Id: 1" \
  -H "Content-Type: application/json"
```

**成功响应** (200):
```json
{
  "success": true,
  "likesCount": 10
}
```

**错误响应**:
- 409: 用户已点赞该文章
- 429: 限流触发
- 401: 未认证

---

### 2. 取消点赞

**端点**: `DELETE /api/articles/:id/like`

**认证**: 需要

**请求示例**:
```bash
# 使用16字符字符串（推荐）
curl -X DELETE http://localhost:3000/api/articles/1/like \
  -H "X-User-Id: 0000000000000001"
```

**成功响应** (200):
```json
{
  "success": true,
  "likesCount": 9
}
```

**错误响应**:
- 404: 点赞记录不存在
- 401: 未认证

---

### 3. 查询点赞状态

**端点**: `GET /api/articles/:id/like-status`

**认证**: 需要

**请求示例**:
```bash
# 使用16字符字符串（推荐）
curl http://localhost:3000/api/articles/1/like-status \
  -H "X-User-Id: 0000000000000001"
```

**成功响应** (200):
```json
{
  "liked": true,
  "likesCount": 10
}
```

---

### 4. 获取点赞数

**端点**: `GET /api/articles/:id/likes-count`

**认证**: 不需要

**请求示例**:
```bash
curl http://localhost:3000/api/articles/1/likes-count
```

**成功响应** (200):
```json
{
  "likesCount": 10
}
```

---

## 技术实现细节

### 缓存策略
- 点赞数缓存在Redis中，键格式：`article:likes:{articleId}`
- 缓存TTL：3600秒（1小时）
- 写入时更新缓存，删除时失效缓存

### 限流机制
- 基于用户ID的限流（16字符字符串格式）
- 使用Redis实现分布式限流
- 键格式：`rate_limit:like:{userId}`（userId为16字符字符串）
- 时间窗口：1秒

### 用户ID格式
- **标准格式**: 16字符字母数字字符串
  - 示例：`0000000000000001`, `abc123def456ghi7`
  - 字符集：`[a-zA-Z0-9]`
  - 长度：固定16字符
- **转换规则**: 整数格式会自动转换为16字符字符串（左侧补零）
  - 示例：`1` → `0000000000000001`
  - 示例：`123` → `0000000000000123`
- **验证**: 无效格式会返回400错误

### 防重复点赞
- 应用层检查 + 数据库唯一约束
- 唯一索引：`(user_id, article_id)`

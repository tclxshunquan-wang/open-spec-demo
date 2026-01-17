# Blog Article Likes Feature

博客文章点赞功能实现，基于 OpenSpec 规范开发。

## 功能特性

- ✅ 文章点赞/取消点赞
- ✅ 显示文章总点赞数
- ✅ 查询用户点赞状态
- ✅ 防重复点赞
- ✅ Redis 缓存点赞数
- ✅ 用户级别限流（1秒1次）

## 技术栈

- Node.js + Express
- SQLite（数据库）
- Redis（缓存和限流）

## 快速开始

### 安装依赖

```bash
npm install
```

### 配置 Redis

确保 Redis 服务运行在 `localhost:6379`（默认配置）

### 运行数据库迁移

```bash
npm run migrate
```

### 启动服务

```bash
npm run dev
```

服务将在 `http://localhost:3000` 启动

## API 文档

### POST /api/articles/:id/like
点赞文章

**请求头**:
- `Authorization: Bearer <token>` (需要认证)

**响应**:
```json
{
  "success": true,
  "likesCount": 10
}
```

### DELETE /api/articles/:id/like
取消点赞

**请求头**:
- `Authorization: Bearer <token>` (需要认证)

**响应**:
```json
{
  "success": true,
  "likesCount": 9
}
```

### GET /api/articles/:id/like-status
查询点赞状态

**请求头**:
- `Authorization: Bearer <token>` (需要认证)

**响应**:
```json
{
  "liked": true,
  "likesCount": 10
}
```

### GET /api/articles/:id/likes-count
获取点赞数

**响应**:
```json
{
  "likesCount": 10
}
```

## 测试

```bash
npm test
```

# 部署文档

## ⚠️ 重要变更：用户ID格式

**破坏性变更**: 用户ID已从整数类型改为16字符固定长度字符串格式。

### 迁移要求
- 运行数据库迁移脚本：`node src/migrations/migrate-user-id.js`
- 更新API调用以使用16字符字符串格式（推荐）
- 整数格式在过渡期仍支持，但已废弃

详见：`MIGRATION.md`

---

## 系统要求

### 必需组件
- Node.js >= 18.0.0
- Redis >= 6.0.0
- SQLite3（已包含在依赖中）

## Redis 配置

### 安装 Redis

**macOS**:
```bash
brew install redis
brew services start redis
```

**Linux (Ubuntu/Debian)**:
```bash
sudo apt-get update
sudo apt-get install redis-server
sudo systemctl start redis
```

**Docker**:
```bash
docker run -d -p 6379:6379 redis:latest
```

### 配置连接

默认配置：
- Host: `localhost`
- Port: `6379`

可通过环境变量覆盖：
```bash
export REDIS_HOST=localhost
export REDIS_PORT=6379
```

## 数据库迁移

运行数据库迁移以创建必要的表结构：

```bash
npm run migrate
```

## 启动服务

### 开发环境
```bash
npm install
npm run dev
```

### 生产环境
```bash
NODE_ENV=production PORT=3000 npm run dev
```

## 环境变量

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `PORT` | 3000 | 服务端口 |
| `REDIS_HOST` | localhost | Redis主机 |
| `REDIS_PORT` | 6379 | Redis端口 |
| `NODE_ENV` | development | 运行环境 |

## 健康检查

服务启动后，访问健康检查端点：

```bash
curl http://localhost:3000/health
```

预期响应：
```json
{
  "status": "ok"
}
```

## 监控建议

1. **Redis连接状态**: 监控Redis连接错误日志
2. **限流触发率**: 监控429状态码频率
3. **缓存命中率**: 监控Redis缓存命中情况
4. **数据库性能**: 监控查询响应时间

## 故障排查

### Redis连接失败
- 检查Redis服务是否运行：`redis-cli ping`
- 检查防火墙设置
- 验证连接配置

### 数据库错误
- 检查数据库文件权限
- 验证表结构是否正确创建
- 查看迁移日志

## 扩展性考虑

### 高并发场景
- 考虑使用Redis Cluster
- 实现读写分离
- 使用连接池

### 数据一致性
- 定期同步Redis和数据库
- 实现缓存失效策略
- 监控数据不一致情况

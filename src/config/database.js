import sqlite3 from 'sqlite3';
import { promisify } from 'util';

const db = new sqlite3.Database(':memory:'); // 使用内存数据库用于演示

// 将回调风格的API转换为Promise
export const dbRun = promisify(db.run.bind(db));
export const dbGet = promisify(db.get.bind(db));
export const dbAll = promisify(db.all.bind(db));

// 初始化数据库表
export async function initDatabase() {
  // 创建文章表（如果不存在）
  await dbRun(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建点赞表（使用TEXT类型存储16字符用户ID）
  await dbRun(`
    CREATE TABLE IF NOT EXISTS article_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL CHECK(length(user_id) = 16),
      article_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, article_id)
    )
  `);

  // 创建索引
  await dbRun(`
    CREATE INDEX IF NOT EXISTS idx_article_likes_article_id 
    ON article_likes(article_id)
  `);

  await dbRun(`
    CREATE INDEX IF NOT EXISTS idx_article_likes_user_id 
    ON article_likes(user_id)
  `);

  // 插入示例文章
  await dbRun(`
    INSERT OR IGNORE INTO articles (id, title, content) 
    VALUES (1, '示例文章', '这是一篇示例文章内容')
  `);

  console.log('Database initialized');
}

export default db;

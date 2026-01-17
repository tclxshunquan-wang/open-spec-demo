import { dbRun, dbGet, dbAll } from '../config/database.js';
import { normalizeUserId } from '../utils/userId.js';

/**
 * 迁移用户ID从整数类型到16字符字符串类型
 */
export async function migrateUserId() {
  try {
    console.log('Starting user ID migration...');
    
    // 检查表是否存在
    const tableInfo = await dbGet(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name='article_likes'
    `);
    
    if (!tableInfo) {
      console.log('Table article_likes does not exist. Skipping migration.');
      return;
    }
    
    // 检查是否已经迁移（user_id已经是TEXT类型）
    const columnInfo = await dbGet(`
      PRAGMA table_info(article_likes)
    `);
    
    // 查找user_id列
    const userIdColumn = columnInfo ? 
      (await dbAll(`PRAGMA table_info(article_likes)`)).find(col => col.name === 'user_id') : null;
    
    if (userIdColumn && userIdColumn.type === 'TEXT') {
      console.log('User ID column is already TEXT type. Migration not needed.');
      return;
    }
    
    // 开始迁移
    console.log('Step 1: Creating temporary column...');
    await dbRun(`
      ALTER TABLE article_likes 
      ADD COLUMN user_id_new TEXT
    `);
    
    console.log('Step 2: Migrating data...');
    // 获取所有现有数据
    const rows = await dbAll(`
      SELECT id, user_id, article_id, created_at 
      FROM article_likes
    `);
    
    console.log(`Found ${rows.length} records to migrate`);
    
    // 转换每条记录
    for (const row of rows) {
      const newUserId = normalizeUserId(row.user_id);
      await dbRun(`
        UPDATE article_likes 
        SET user_id_new = ? 
        WHERE id = ?
      `, [newUserId, row.id]);
    }
    
    console.log('Step 3: Dropping old column and renaming...');
    // SQLite不支持直接删除列，需要重建表
    await dbRun(`BEGIN TRANSACTION`);
    
    try {
      // 创建新表
      await dbRun(`
        CREATE TABLE article_likes_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL CHECK(length(user_id) = 16),
          article_id INTEGER NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(user_id, article_id)
        )
      `);
      
      // 复制数据
      await dbRun(`
        INSERT INTO article_likes_new (id, user_id, article_id, created_at)
        SELECT id, user_id_new, article_id, created_at
        FROM article_likes
      `);
      
      // 删除旧表
      await dbRun(`DROP TABLE article_likes`);
      
      // 重命名新表
      await dbRun(`ALTER TABLE article_likes_new RENAME TO article_likes`);
      
      // 重建索引
      await dbRun(`
        CREATE INDEX IF NOT EXISTS idx_article_likes_article_id 
        ON article_likes(article_id)
      `);
      
      await dbRun(`
        CREATE INDEX IF NOT EXISTS idx_article_likes_user_id 
        ON article_likes(user_id)
      `);
      
      await dbRun(`COMMIT`);
      console.log('Migration completed successfully!');
    } catch (error) {
      await dbRun(`ROLLBACK`);
      throw error;
    }
    
    // 验证迁移结果
    const count = await dbGet(`
      SELECT COUNT(*) as count FROM article_likes
    `);
    console.log(`Migration verified: ${count.count} records in article_likes table`);
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// 如果直接运行此脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateUserId()
    .then(() => {
      console.log('Migration script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration script failed:', error);
      process.exit(1);
    });
}

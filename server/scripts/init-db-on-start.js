/**
 * 数据库初始化脚本
 * 在应用启动时自动检查并创建表结构（如果不存在）
 */

const fs = require('fs');
const path = require('path');
const db = require('../config/database');

async function initDatabase() {
  try {
    // 检查 users 表是否存在
    const [tables] = await db.query(
      "SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'users'"
    );

    if (tables[0].count === 0) {
      console.log('数据库表不存在，开始初始化...');
      
      // 读取 SQL 文件
      const sqlPath = path.join(__dirname, '../../database/schema.sql');
      const sql = fs.readFileSync(sqlPath, 'utf8');
      
      // 分割 SQL 语句（按分号）
      const statements = sql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));
      
      // 执行每个 SQL 语句
      for (const statement of statements) {
        if (statement) {
          try {
            await db.query(statement);
          } catch (error) {
            // 忽略某些错误（如表已存在）
            if (!error.message.includes('already exists')) {
              console.error('执行 SQL 失败:', error.message);
            }
          }
        }
      }
      
      console.log('数据库初始化完成！');
    } else {
      console.log('数据库表已存在，跳过初始化');
    }
  } catch (error) {
    console.error('数据库初始化失败:', error);
    // 不阻止应用启动，只是记录错误
  }
}

module.exports = initDatabase;


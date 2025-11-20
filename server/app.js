const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./config/database');
const travelRoutes = require('./routes/travel');
const billRoutes = require('./routes/bill');
const settlementRoutes = require('./routes/settlement');
const userRoutes = require('./routes/user');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（用于上传的图片）
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 路由
app.use('/api/travel', travelRoutes);
app.use('/api/bill', billRoutes);
app.use('/api/settlement', settlementRoutes);
app.use('/api/user', userRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 启动服务器
app.listen(PORT, async () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  // 初始化数据库连接
  await db.connect();
  
  // 自动初始化数据库表结构（如果不存在）
  if (process.env.AUTO_INIT_DB !== 'false') {
    try {
      const initDb = require('./scripts/init-db-on-start');
      await initDb();
    } catch (error) {
      console.log('数据库自动初始化跳过（可选功能）');
    }
  }
});

module.exports = app;


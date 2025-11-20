const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * 用户登录/注册（微信授权）
 */
router.post('/login', async (req, res) => {
  try {
    const { openid, nickname, avatar } = req.body;
    
    if (!openid) {
      return res.json({ success: false, message: 'openid不能为空' });
    }
    
    // 查找用户
    let users = await db.query('SELECT * FROM users WHERE openid = ?', [openid]);
    
    if (users.length === 0) {
      // 新用户注册
      const result = await db.query(
        'INSERT INTO users (openid, nickname, avatar, created_at) VALUES (?, ?, ?, NOW())',
        [openid, nickname || '微信用户', avatar || '']
      );
      
      users = await db.query('SELECT * FROM users WHERE user_id = ?', [result.insertId]);
    } else {
      // 更新用户信息
      await db.query(
        'UPDATE users SET nickname = ?, avatar = ?, updated_at = NOW() WHERE openid = ?',
        [nickname || users[0].nickname, avatar || users[0].avatar, openid]
      );
      
      users = await db.query('SELECT * FROM users WHERE openid = ?', [openid]);
    }
    
    res.json({
      success: true,
      data: users[0]
    });
  } catch (error) {
    console.error('用户登录失败:', error);
    res.json({ success: false, message: '登录失败' });
  }
});

/**
 * 获取用户信息
 */
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const users = await db.query('SELECT * FROM users WHERE user_id = ?', [userId]);
    
    if (users.length === 0) {
      return res.json({ success: false, message: '用户不存在' });
    }
    
    res.json({ success: true, data: users[0] });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.json({ success: false, message: '获取失败' });
  }
});

module.exports = router;


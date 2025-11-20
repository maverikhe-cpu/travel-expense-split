const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { generateInviteCode } = require('../utils/helpers');

/**
 * 创建旅行团
 */
router.post('/create', async (req, res) => {
  try {
    const { name, destination, start_date, end_date, budget, creator_id } = req.body;
    
    if (!name || !creator_id) {
      return res.json({ success: false, message: '名称和创建者ID不能为空' });
    }
    
    const inviteCode = generateInviteCode();
    
    const sql = `
      INSERT INTO travels (name, destination, start_date, end_date, budget, invite_code, creator_id, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active', NOW())
    `;
    
    const result = await db.query(sql, [
      name, destination, start_date, end_date, budget || null, inviteCode, creator_id
    ]);
    
    const travelId = result.insertId;
    
    // 创建者自动加入
    await db.query(
      'INSERT INTO travel_members (travel_id, user_id, role, joined_at) VALUES (?, ?, ?, NOW())',
      [travelId, creator_id, 'creator']
    );
    
    res.json({
      success: true,
      data: {
        travel_id: travelId,
        invite_code: inviteCode
      }
    });
  } catch (error) {
    console.error('创建旅行团失败:', error);
    res.json({ success: false, message: '创建失败' });
  }
});

/**
 * 通过邀请码加入旅行团
 */
router.post('/join', async (req, res) => {
  try {
    const { invite_code, user_id, nickname, avatar } = req.body;
    
    if (!invite_code || !user_id) {
      return res.json({ success: false, message: '邀请码和用户ID不能为空' });
    }
    
    // 查找旅行团
    const travels = await db.query(
      'SELECT * FROM travels WHERE invite_code = ? AND status = ?',
      [invite_code, 'active']
    );
    
    if (travels.length === 0) {
      return res.json({ success: false, message: '邀请码无效或旅行团已结束' });
    }
    
    const travel = travels[0];
    
    // 检查是否已加入
    const existing = await db.query(
      'SELECT * FROM travel_members WHERE travel_id = ? AND user_id = ?',
      [travel.travel_id, user_id]
    );
    
    if (existing.length > 0) {
      return res.json({ success: false, message: '您已加入该旅行团' });
    }
    
    // 加入旅行团
    await db.query(
      'INSERT INTO travel_members (travel_id, user_id, role, nickname, avatar, joined_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [travel.travel_id, user_id, 'member', nickname, avatar]
    );
    
    res.json({
      success: true,
      data: { travel_id: travel.travel_id }
    });
  } catch (error) {
    console.error('加入旅行团失败:', error);
    res.json({ success: false, message: '加入失败' });
  }
});

/**
 * 获取旅行团详情
 */
router.get('/:travelId', async (req, res) => {
  try {
    const { travelId } = req.params;
    
    const travels = await db.query(
      'SELECT * FROM travels WHERE travel_id = ?',
      [travelId]
    );
    
    if (travels.length === 0) {
      return res.json({ success: false, message: '旅行团不存在' });
    }
    
    const travel = travels[0];
    
    // 获取成员列表
    const members = await db.query(
      `SELECT tm.*, u.nickname, u.avatar 
       FROM travel_members tm 
       LEFT JOIN users u ON tm.user_id = u.user_id 
       WHERE tm.travel_id = ? AND tm.status = 'active'
       ORDER BY tm.joined_at ASC`,
      [travelId]
    );
    
    travel.members = members;
    
    res.json({ success: true, data: travel });
  } catch (error) {
    console.error('获取旅行团详情失败:', error);
    res.json({ success: false, message: '获取失败' });
  }
});

/**
 * 获取用户的旅行团列表
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const travels = await db.query(
      `SELECT t.*, tm.role, tm.nickname as member_nickname
       FROM travels t
       INNER JOIN travel_members tm ON t.travel_id = tm.travel_id
       WHERE tm.user_id = ? AND tm.status = 'active'
       ORDER BY t.created_at DESC`,
      [userId]
    );
    
    res.json({ success: true, data: travels });
  } catch (error) {
    console.error('获取旅行团列表失败:', error);
    res.json({ success: false, message: '获取失败' });
  }
});

/**
 * 移除成员
 */
router.post('/:travelId/remove-member', async (req, res) => {
  try {
    const { travelId } = req.params;
    const { member_id, operator_id } = req.body;
    
    // 检查操作权限
    const operator = await db.query(
      'SELECT role FROM travel_members WHERE travel_id = ? AND user_id = ?',
      [travelId, operator_id]
    );
    
    if (operator.length === 0 || operator[0].role !== 'creator') {
      return res.json({ success: false, message: '无权限操作' });
    }
    
    // 标记成员为已退出
    await db.query(
      'UPDATE travel_members SET status = ? WHERE travel_id = ? AND user_id = ?',
      ['removed', travelId, member_id]
    );
    
    res.json({ success: true, message: '移除成功' });
  } catch (error) {
    console.error('移除成员失败:', error);
    res.json({ success: false, message: '移除失败' });
  }
});

module.exports = router;


const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { calculateDebts, optimizePayments } = require('../services/settlementService');

/**
 * 获取债务看板
 */
router.get('/dashboard/:travelId/:userId', async (req, res) => {
  try {
    const { travelId, userId } = req.params;
    
    // 获取所有有效账单
    const bills = await db.query(
      'SELECT * FROM bills WHERE travel_id = ? AND status = ?',
      [travelId, 'active']
    );
    
    // 获取所有成员
    const members = await db.query(
      'SELECT user_id FROM travel_members WHERE travel_id = ? AND status = ?',
      [travelId, 'active']
    );
    
    // 计算债务关系
    const debts = calculateDebts(bills, members);
    
    // 获取当前用户的债务
    const userDebt = debts[userId] || 0;
    
    // 计算应收和应付
    let receivable = 0; // 应收
    let payable = 0;    // 应付
    
    if (userDebt > 0) {
      receivable = userDebt;
    } else {
      payable = Math.abs(userDebt);
    }
    
    // 获取明细
    const details = [];
    for (const [memberId, amount] of Object.entries(debts)) {
      if (memberId === userId) continue;
      
      if (amount > 0.01) {
        // 别人欠我
        const member = await db.query(
          'SELECT user_id, nickname, avatar FROM users WHERE user_id = ?',
          [memberId]
        );
        if (member.length > 0) {
          details.push({
            type: 'receivable',
            user_id: memberId,
            nickname: member[0].nickname,
            avatar: member[0].avatar,
            amount: parseFloat(amount.toFixed(2))
          });
        }
      } else if (amount < -0.01) {
        // 我欠别人
        const member = await db.query(
          'SELECT user_id, nickname, avatar FROM users WHERE user_id = ?',
          [memberId]
        );
        if (member.length > 0) {
          details.push({
            type: 'payable',
            user_id: memberId,
            nickname: member[0].nickname,
            avatar: member[0].avatar,
            amount: parseFloat(Math.abs(amount).toFixed(2))
          });
        }
      }
    }
    
    res.json({
      success: true,
      data: {
        receivable: parseFloat(receivable.toFixed(2)),
        payable: parseFloat(payable.toFixed(2)),
        details
      }
    });
  } catch (error) {
    console.error('获取债务看板失败:', error);
    res.json({ success: false, message: '获取失败' });
  }
});

/**
 * 获取最优结算方案
 */
router.get('/optimize/:travelId', async (req, res) => {
  try {
    const { travelId } = req.params;
    
    // 获取所有有效账单
    const bills = await db.query(
      'SELECT * FROM bills WHERE travel_id = ? AND status = ?',
      [travelId, 'active']
    );
    
    // 获取所有成员
    const members = await db.query(
      'SELECT user_id FROM travel_members WHERE travel_id = ? AND status = ?',
      [travelId, 'active']
    );
    
    // 计算债务关系
    const debts = calculateDebts(bills, members);
    
    // 生成最优结算方案
    const transactions = optimizePayments(debts);
    
    // 补充用户信息
    const result = await Promise.all(transactions.map(async (t) => {
      const [fromUser, toUser] = await Promise.all([
        db.query('SELECT user_id, nickname, avatar FROM users WHERE user_id = ?', [t.from]),
        db.query('SELECT user_id, nickname, avatar FROM users WHERE user_id = ?', [t.to])
      ]);
      
      return {
        from: {
          user_id: t.from,
          nickname: fromUser[0]?.nickname || '未知',
          avatar: fromUser[0]?.avatar || ''
        },
        to: {
          user_id: t.to,
          nickname: toUser[0]?.nickname || '未知',
          avatar: toUser[0]?.avatar || ''
        },
        amount: t.amount
      };
    }));
    
    res.json({
      success: true,
      data: {
        transactions: result,
        total_count: result.length
      }
    });
  } catch (error) {
    console.error('获取结算方案失败:', error);
    res.json({ success: false, message: '获取失败' });
  }
});

/**
 * 标记还款
 */
router.post('/repay', async (req, res) => {
  try {
    const { travel_id, from_user_id, to_user_id, amount, note } = req.body;
    
    if (!travel_id || !from_user_id || !to_user_id || !amount) {
      return res.json({ success: false, message: '必填字段不能为空' });
    }
    
    // 插入还款记录
    await db.query(
      `INSERT INTO repayments (travel_id, from_user_id, to_user_id, amount, note, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'pending', NOW())`,
      [travel_id, from_user_id, to_user_id, parseFloat(amount), note || '']
    );
    
    res.json({ success: true, message: '还款记录已创建' });
  } catch (error) {
    console.error('标记还款失败:', error);
    res.json({ success: false, message: '操作失败' });
  }
});

/**
 * 确认收款
 */
router.post('/confirm', async (req, res) => {
  try {
    const { repayment_id, user_id } = req.body;
    
    // 检查权限
    const repayments = await db.query(
      'SELECT * FROM repayments WHERE repayment_id = ?',
      [repayment_id]
    );
    
    if (repayments.length === 0) {
      return res.json({ success: false, message: '还款记录不存在' });
    }
    
    const repayment = repayments[0];
    if (repayment.to_user_id !== user_id) {
      return res.json({ success: false, message: '无权限确认' });
    }
    
    // 更新状态
    await db.query(
      'UPDATE repayments SET status = ?, confirmed_at = NOW() WHERE repayment_id = ?',
      ['confirmed', repayment_id]
    );
    
    res.json({ success: true, message: '确认成功' });
  } catch (error) {
    console.error('确认收款失败:', error);
    res.json({ success: false, message: '操作失败' });
  }
});

module.exports = router;


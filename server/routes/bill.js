const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { calculateSplit } = require('../services/splitService');
const multer = require('multer');
const path = require('path');

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'bill-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('只支持图片格式'));
    }
  }
});

/**
 * 添加账单
 */
router.post('/create', upload.array('receipts', 3), async (req, res) => {
  try {
    const { 
      travel_id, 
      amount, 
      category, 
      payer_id, 
      expense_date, 
      split_type, 
      participants,
      custom_amounts,
      note 
    } = req.body;
    
    if (!travel_id || !amount || !payer_id || !split_type) {
      return res.json({ success: false, message: '必填字段不能为空' });
    }
    
    // 处理参与成员
    const participantList = JSON.parse(participants || '[]');
    
    // 计算分摊
    let splitDetails;
    try {
      splitDetails = calculateSplit({
        totalAmount: parseFloat(amount),
        splitType: split_type,
        participants: participantList,
        customAmounts: custom_amounts ? JSON.parse(custom_amounts) : null
      });
    } catch (error) {
      return res.json({ success: false, message: error.message });
    }
    
    // 处理上传的图片
    const receiptUrls = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];
    
    // 插入账单
    const sql = `
      INSERT INTO bills (travel_id, amount, category, payer_id, expense_date, split_type, split_details, receipts, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    
    const result = await db.query(sql, [
      travel_id,
      parseFloat(amount),
      category || '其他',
      payer_id,
      expense_date || new Date().toISOString().split('T')[0],
      split_type,
      JSON.stringify(splitDetails),
      JSON.stringify(receiptUrls),
      note || ''
    ]);
    
    // 记录操作日志
    await db.query(
      'INSERT INTO operation_logs (travel_id, bill_id, user_id, action, details, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [travel_id, result.insertId, payer_id, 'create', JSON.stringify({ amount, category })]
    );
    
    res.json({
      success: true,
      data: { bill_id: result.insertId }
    });
  } catch (error) {
    console.error('添加账单失败:', error);
    res.json({ success: false, message: '添加失败' });
  }
});

/**
 * 获取旅行团的账单列表
 */
router.get('/travel/:travelId', async (req, res) => {
  try {
    const { travelId } = req.params;
    const { start_date, end_date, category, payer_id } = req.query;
    
    let sql = `
      SELECT b.*, u.nickname as payer_nickname, u.avatar as payer_avatar
      FROM bills b
      LEFT JOIN users u ON b.payer_id = u.user_id
      WHERE b.travel_id = ?
    `;
    const params = [travelId];
    
    if (start_date) {
      sql += ' AND b.expense_date >= ?';
      params.push(start_date);
    }
    if (end_date) {
      sql += ' AND b.expense_date <= ?';
      params.push(end_date);
    }
    if (category) {
      sql += ' AND b.category = ?';
      params.push(category);
    }
    if (payer_id) {
      sql += ' AND b.payer_id = ?';
      params.push(payer_id);
    }
    
    sql += ' ORDER BY b.expense_date DESC, b.created_at DESC';
    
    const bills = await db.query(sql, params);
    
    // 解析JSON字段
    bills.forEach(bill => {
      bill.split_details = JSON.parse(bill.split_details || '[]');
      bill.receipts = JSON.parse(bill.receipts || '[]');
    });
    
    res.json({ success: true, data: bills });
  } catch (error) {
    console.error('获取账单列表失败:', error);
    res.json({ success: false, message: '获取失败' });
  }
});

/**
 * 获取账单详情
 */
router.get('/:billId', async (req, res) => {
  try {
    const { billId } = req.params;
    
    const bills = await db.query(
      `SELECT b.*, u.nickname as payer_nickname, u.avatar as payer_avatar
       FROM bills b
       LEFT JOIN users u ON b.payer_id = u.user_id
       WHERE b.bill_id = ?`,
      [billId]
    );
    
    if (bills.length === 0) {
      return res.json({ success: false, message: '账单不存在' });
    }
    
    const bill = bills[0];
    bill.split_details = JSON.parse(bill.split_details || '[]');
    bill.receipts = JSON.parse(bill.receipts || '[]');
    
    res.json({ success: true, data: bill });
  } catch (error) {
    console.error('获取账单详情失败:', error);
    res.json({ success: false, message: '获取失败' });
  }
});

/**
 * 更新账单
 */
router.put('/:billId', async (req, res) => {
  try {
    const { billId } = req.params;
    const { user_id, amount, category, split_type, participants, note } = req.body;
    
    // 检查权限（只有创建者可以修改）
    const bills = await db.query('SELECT * FROM bills WHERE bill_id = ?', [billId]);
    if (bills.length === 0) {
      return res.json({ success: false, message: '账单不存在' });
    }
    
    const bill = bills[0];
    if (bill.payer_id !== user_id) {
      return res.json({ success: false, message: '无权限修改' });
    }
    
    // 重新计算分摊
    const participantList = JSON.parse(participants || '[]');
    let splitDetails;
    try {
      splitDetails = calculateSplit({
        totalAmount: parseFloat(amount),
        splitType: split_type || bill.split_type,
        participants: participantList,
        customAmounts: null
      });
    } catch (error) {
      return res.json({ success: false, message: error.message });
    }
    
    // 更新账单
    await db.query(
      `UPDATE bills SET amount = ?, category = ?, split_type = ?, split_details = ?, note = ?, updated_at = NOW()
       WHERE bill_id = ?`,
      [amount, category, split_type || bill.split_type, JSON.stringify(splitDetails), note, billId]
    );
    
    // 记录操作日志
    await db.query(
      'INSERT INTO operation_logs (travel_id, bill_id, user_id, action, details, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [bill.travel_id, billId, user_id, 'update', JSON.stringify({ amount, category })]
    );
    
    res.json({ success: true, message: '更新成功' });
  } catch (error) {
    console.error('更新账单失败:', error);
    res.json({ success: false, message: '更新失败' });
  }
});

/**
 * 删除账单
 */
router.delete('/:billId', async (req, res) => {
  try {
    const { billId } = req.params;
    const { user_id } = req.body;
    
    // 检查权限
    const bills = await db.query('SELECT * FROM bills WHERE bill_id = ?', [billId]);
    if (bills.length === 0) {
      return res.json({ success: false, message: '账单不存在' });
    }
    
    const bill = bills[0];
    
    // 检查是否是创建者或记账人
    const members = await db.query(
      'SELECT role FROM travel_members WHERE travel_id = ? AND user_id = ?',
      [bill.travel_id, user_id]
    );
    
    const isCreator = members.length > 0 && members[0].role === 'creator';
    const isPayer = bill.payer_id === user_id;
    
    if (!isCreator && !isPayer) {
      return res.json({ success: false, message: '无权限删除' });
    }
    
    // 软删除
    await db.query('UPDATE bills SET status = ? WHERE bill_id = ?', ['deleted', billId]);
    
    // 记录操作日志
    await db.query(
      'INSERT INTO operation_logs (travel_id, bill_id, user_id, action, details, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [bill.travel_id, billId, user_id, 'delete', JSON.stringify({})]
    );
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除账单失败:', error);
    res.json({ success: false, message: '删除失败' });
  }
});

module.exports = router;


/**
 * 结算服务 - 实现最优结算算法
 */

/**
 * 计算最优结算方案（贪心算法）
 * @param {Object} debts - 债务关系 {userId: amount}，正数表示应收，负数表示应付
 * @returns {Array} 结算方案 [{from, to, amount}]
 */
function optimizePayments(debts) {
  // 分离债权人和债务人
  const creditors = [];
  const debtors = [];
  
  for (const [userId, amount] of Object.entries(debts)) {
    if (amount > 0.01) { // 应收（考虑浮点数精度）
      creditors.push({ userId, amount: parseFloat(amount.toFixed(2)) });
    } else if (amount < -0.01) { // 应付
      debtors.push({ userId, amount: Math.abs(parseFloat(amount.toFixed(2))) });
    }
  }
  
  // 按金额降序排序
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);
  
  const transactions = [];
  let i = 0, j = 0;
  
  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    
    const settle = Math.min(creditor.amount, debtor.amount);
    
    if (settle > 0.01) { // 避免极小金额
      transactions.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: parseFloat(settle.toFixed(2))
      });
      
      creditor.amount = parseFloat((creditor.amount - settle).toFixed(2));
      debtor.amount = parseFloat((debtor.amount - settle).toFixed(2));
    }
    
    if (creditor.amount < 0.01) i++;
    if (debtor.amount < 0.01) j++;
  }
  
  return transactions;
}

/**
 * 计算所有成员的债务关系
 * @param {Array} bills - 账单列表
 * @param {Array} members - 成员列表
 * @returns {Object} 债务关系 {userId: amount}
 */
function calculateDebts(bills, members) {
  const debts = {};
  
  // 初始化所有成员的债务为0
  members.forEach(member => {
    debts[member.user_id] = 0;
  });
  
  // 遍历每笔账单
  bills.forEach(bill => {
    const payerId = bill.payer_id;
    const totalAmount = parseFloat(bill.amount);
    
    // 计算支付人应收金额（初始为总金额）
    if (!debts[payerId]) debts[payerId] = 0;
    debts[payerId] += totalAmount;
    
    // 根据分摊方式计算每人应付
    const splitDetails = JSON.parse(bill.split_details || '[]');
    
    splitDetails.forEach(detail => {
      const participantId = detail.user_id;
      const shareAmount = parseFloat(detail.amount);
      
      if (!debts[participantId]) debts[participantId] = 0;
      debts[participantId] -= shareAmount; // 应付为负数
    });
  });
  
  // 处理已还款记录
  // 这里需要从数据库查询还款记录，暂时简化处理
  
  return debts;
}

module.exports = {
  optimizePayments,
  calculateDebts
};


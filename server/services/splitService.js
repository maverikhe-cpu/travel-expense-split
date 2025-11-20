/**
 * 分摊服务 - 处理各种分摊方式的计算
 */

const SPLIT_TYPES = {
  EQUAL: 'equal',           // 均摊
  BY_HEAD: 'by_head',       // 按人头
  BY_SHARE: 'by_share',     // 按份额
  BY_CUSTOM: 'by_custom',   // 自定义金额
  SPECIFIC: 'specific'      // 指定成员
};

/**
 * 计算分摊金额
 * @param {Object} params - 分摊参数
 * @param {number} params.totalAmount - 总金额
 * @param {string} params.splitType - 分摊类型
 * @param {Array} params.participants - 参与成员 [{user_id, share?}]
 * @param {Array} params.customAmounts - 自定义金额 [{user_id, amount}]
 * @returns {Array} 分摊结果 [{user_id, amount}]
 */
function calculateSplit(params) {
  const { totalAmount, splitType, participants, customAmounts } = params;
  
  if (!participants || participants.length === 0) {
    throw new Error('参与成员不能为空');
  }
  
  switch (splitType) {
    case SPLIT_TYPES.EQUAL:
      return calculateEqual(totalAmount, participants);
    
    case SPLIT_TYPES.BY_HEAD:
      return calculateByHead(totalAmount, participants);
    
    case SPLIT_TYPES.BY_SHARE:
      return calculateByShare(totalAmount, participants);
    
    case SPLIT_TYPES.BY_CUSTOM:
      return calculateCustom(totalAmount, customAmounts);
    
    case SPLIT_TYPES.SPECIFIC:
      return calculateEqual(totalAmount, participants);
    
    default:
      throw new Error('不支持的分摊类型');
  }
}

/**
 * 均摊
 */
function calculateEqual(totalAmount, participants) {
  const count = participants.length;
  const perPerson = totalAmount / count;
  const remainder = totalAmount - (perPerson * count);
  
  return participants.map((p, index) => ({
    user_id: p.user_id,
    amount: parseFloat((perPerson + (index === 0 ? remainder : 0)).toFixed(2))
  }));
}

/**
 * 按人头（排除不计费的成员）
 */
function calculateByHead(totalAmount, participants) {
  // 过滤出需要计费的成员（share不为0）
  const payingParticipants = participants.filter(p => p.share !== 0);
  return calculateEqual(totalAmount, payingParticipants);
}

/**
 * 按份额
 */
function calculateByShare(totalAmount, participants) {
  const totalShare = participants.reduce((sum, p) => sum + (p.share || 1), 0);
  
  if (totalShare === 0) {
    throw new Error('总份额不能为0');
  }
  
  let allocated = 0;
  const result = participants.map((p, index) => {
    const share = p.share || 1;
    const amount = (totalAmount * share) / totalShare;
    const rounded = index === participants.length - 1 
      ? parseFloat((totalAmount - allocated).toFixed(2)) // 最后一人承担余数
      : parseFloat(amount.toFixed(2));
    allocated += rounded;
    return {
      user_id: p.user_id,
      amount: rounded
    };
  });
  
  return result;
}

/**
 * 自定义金额
 */
function calculateCustom(totalAmount, customAmounts) {
  if (!customAmounts || customAmounts.length === 0) {
    throw new Error('自定义金额不能为空');
  }
  
  const total = customAmounts.reduce((sum, item) => sum + parseFloat(item.amount), 0);
  
  if (Math.abs(total - totalAmount) > 0.01) {
    throw new Error(`自定义金额总和(${total})与总金额(${totalAmount})不匹配`);
  }
  
  return customAmounts.map(item => ({
    user_id: item.user_id,
    amount: parseFloat(parseFloat(item.amount).toFixed(2))
  }));
}

/**
 * 根据分类推荐分摊方式
 */
function recommendSplitType(category) {
  const recommendations = {
    '酒店': SPLIT_TYPES.EQUAL,
    '打车': SPLIT_TYPES.BY_HEAD,
    '餐饮': SPLIT_TYPES.BY_HEAD,
    '门票': SPLIT_TYPES.BY_HEAD,
    '购物': SPLIT_TYPES.SPECIFIC,
    '其他': SPLIT_TYPES.EQUAL
  };
  
  return recommendations[category] || SPLIT_TYPES.EQUAL;
}

module.exports = {
  calculateSplit,
  recommendSplitType,
  SPLIT_TYPES
};


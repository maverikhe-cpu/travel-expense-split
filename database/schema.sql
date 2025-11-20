-- 旅行费用分摊小程序数据库结构

-- 用户表
CREATE TABLE IF NOT EXISTS `users` (
  `user_id` INT AUTO_INCREMENT PRIMARY KEY,
  `openid` VARCHAR(100) UNIQUE NOT NULL COMMENT '微信openid',
  `nickname` VARCHAR(50) COMMENT '昵称',
  `avatar` VARCHAR(500) COMMENT '头像URL',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_openid` (`openid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 旅行团表
CREATE TABLE IF NOT EXISTS `travels` (
  `travel_id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT '旅行团名称',
  `destination` VARCHAR(100) COMMENT '目的地',
  `start_date` DATE COMMENT '开始日期',
  `end_date` DATE COMMENT '结束日期',
  `budget` DECIMAL(10,2) COMMENT '预算金额',
  `invite_code` VARCHAR(10) UNIQUE NOT NULL COMMENT '邀请码',
  `creator_id` INT NOT NULL COMMENT '创建者ID',
  `status` ENUM('active', 'ended', 'archived') DEFAULT 'active' COMMENT '状态',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_creator` (`creator_id`),
  INDEX `idx_invite_code` (`invite_code`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='旅行团表';

-- 旅行团成员表
CREATE TABLE IF NOT EXISTS `travel_members` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `travel_id` INT NOT NULL COMMENT '旅行团ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `role` ENUM('creator', 'member') DEFAULT 'member' COMMENT '角色',
  `nickname` VARCHAR(50) COMMENT '在旅行团中的备注名',
  `avatar` VARCHAR(500) COMMENT '头像',
  `status` ENUM('active', 'removed') DEFAULT 'active' COMMENT '状态',
  `joined_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_travel_user` (`travel_id`, `user_id`),
  INDEX `idx_travel` (`travel_id`),
  INDEX `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='旅行团成员表';

-- 账单表
CREATE TABLE IF NOT EXISTS `bills` (
  `bill_id` INT AUTO_INCREMENT PRIMARY KEY,
  `travel_id` INT NOT NULL COMMENT '旅行团ID',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '金额',
  `category` VARCHAR(50) DEFAULT '其他' COMMENT '分类',
  `payer_id` INT NOT NULL COMMENT '支付人ID',
  `expense_date` DATE NOT NULL COMMENT '支出日期',
  `split_type` VARCHAR(20) NOT NULL COMMENT '分摊类型',
  `split_details` TEXT COMMENT '分摊明细JSON',
  `receipts` TEXT COMMENT '小票图片URLs JSON',
  `note` VARCHAR(500) COMMENT '备注',
  `status` ENUM('active', 'deleted') DEFAULT 'active' COMMENT '状态',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_travel` (`travel_id`),
  INDEX `idx_payer` (`payer_id`),
  INDEX `idx_date` (`expense_date`),
  INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='账单表';

-- 还款记录表
CREATE TABLE IF NOT EXISTS `repayments` (
  `repayment_id` INT AUTO_INCREMENT PRIMARY KEY,
  `travel_id` INT NOT NULL COMMENT '旅行团ID',
  `from_user_id` INT NOT NULL COMMENT '付款人ID',
  `to_user_id` INT NOT NULL COMMENT '收款人ID',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '金额',
  `note` VARCHAR(500) COMMENT '备注',
  `receipt` VARCHAR(500) COMMENT '转账凭证',
  `status` ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending' COMMENT '状态',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `confirmed_at` DATETIME COMMENT '确认时间',
  INDEX `idx_travel` (`travel_id`),
  INDEX `idx_from_user` (`from_user_id`),
  INDEX `idx_to_user` (`to_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='还款记录表';

-- 操作日志表
CREATE TABLE IF NOT EXISTS `operation_logs` (
  `log_id` INT AUTO_INCREMENT PRIMARY KEY,
  `travel_id` INT NOT NULL COMMENT '旅行团ID',
  `bill_id` INT COMMENT '账单ID',
  `user_id` INT NOT NULL COMMENT '操作用户ID',
  `action` VARCHAR(50) NOT NULL COMMENT '操作类型',
  `details` TEXT COMMENT '操作详情JSON',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_travel` (`travel_id`),
  INDEX `idx_bill` (`bill_id`),
  INDEX `idx_user` (`user_id`),
  INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';


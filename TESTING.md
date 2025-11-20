# 测试指南

## 本地测试

### 1. 后端API测试

#### 使用 curl 测试

```bash
# 健康检查
curl http://localhost:3000/health

# 创建用户（登录）
curl -X POST http://localhost:3000/api/user/login \
  -H "Content-Type: application/json" \
  -d '{"openid":"test_openid_001","nickname":"测试用户","avatar":"https://example.com/avatar.jpg"}'

# 创建旅行团（需要先获取user_id）
curl -X POST http://localhost:3000/api/travel/create \
  -H "Content-Type: application/json" \
  -d '{
    "name":"2024春节旅行",
    "destination":"云南大理",
    "start_date":"2024-02-01",
    "end_date":"2024-02-07",
    "budget":5000,
    "creator_id":1
  }'

# 获取旅行团列表
curl http://localhost:3000/api/travel/user/1

# 创建账单
curl -X POST http://localhost:3000/api/bill/create \
  -H "Content-Type: application/json" \
  -d '{
    "travel_id":1,
    "amount":640,
    "category":"餐饮",
    "payer_id":1,
    "expense_date":"2024-02-01",
    "split_type":"equal",
    "participants":"[{\"user_id\":1,\"selected\":true,\"share\":1},{\"user_id\":2,\"selected\":true,\"share\":1}]",
    "note":"晚餐"
  }'

# 获取结算方案
curl http://localhost:3000/api/settlement/optimize/1
```

#### 使用 Postman 测试

1. 导入以下测试集合：

```json
{
  "info": {
    "name": "旅行费用分摊API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "健康检查",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/health"
      }
    },
    {
      "name": "用户登录",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"openid\":\"test_001\",\"nickname\":\"测试用户\"}"
        },
        "url": "http://localhost:3000/api/user/login"
      }
    }
  ]
}
```

### 2. 数据库测试

```sql
-- 检查表是否创建成功
SHOW TABLES;

-- 检查用户表
SELECT * FROM users LIMIT 5;

-- 检查旅行团表
SELECT * FROM travels LIMIT 5;

-- 检查账单表
SELECT * FROM bills LIMIT 5;

-- 测试结算算法：创建测试数据
INSERT INTO travels (name, invite_code, creator_id, status) 
VALUES ('测试旅行', 'TEST01', 1, 'active');

INSERT INTO travel_members (travel_id, user_id, role, status) VALUES
(1, 1, 'creator', 'active'),
(1, 2, 'member', 'active'),
(1, 3, 'member', 'active');

INSERT INTO bills (travel_id, amount, category, payer_id, expense_date, split_type, split_details, status) VALUES
(1, 300, '餐饮', 1, '2024-02-01', 'equal', '[{"user_id":1,"amount":100},{"user_id":2,"amount":100},{"user_id":3,"amount":100}]', 'active'),
(1, 200, '交通', 2, '2024-02-02', 'equal', '[{"user_id":1,"amount":66.67},{"user_id":2,"amount":66.67},{"user_id":3,"amount":66.66}]', 'active');
```

### 3. 小程序测试

#### 功能测试清单

**旅行团管理**
- [ ] 创建旅行团（名称、目的地、日期、预算）
- [ ] 查看旅行团列表
- [ ] 切换当前旅行团
- [ ] 查看旅行团详情
- [ ] 复制邀请码
- [ ] 通过邀请码加入（需要两个账号测试）

**账单管理**
- [ ] 添加账单（金额、分类、日期）
- [ ] 选择分摊方式（均摊、按人头、指定成员）
- [ ] 选择参与成员
- [ ] 上传小票照片（最多3张）
- [ ] 查看账单列表
- [ ] 查看账单详情
- [ ] 编辑账单（仅创建者）
- [ ] 删除账单（仅创建者）

**结算功能**
- [ ] 查看债务看板（应收/应付）
- [ ] 查看债务明细
- [ ] 查看最优结算方案
- [ ] 标记还款
- [ ] 确认收款

**数据同步**
- [ ] 下拉刷新更新数据
- [ ] 多设备同时记账（测试并发）
- [ ] 网络断开后重新连接

#### 测试场景

**场景1：3人AA制晚餐**
1. 创建旅行团，邀请2个成员
2. 成员A添加账单：640元，餐饮，均摊
3. 检查结算：A应收426.67元，B和C各应付213.33元
4. 查看最优结算方案：B→A: 213.33, C→A: 213.33

**场景2：酒店差异化分摊**
1. 添加账单：1800元，住宿
2. 选择"按份额"分摊：A(1.5), B(1), C(1)
3. 检查分摊：A应付771.43元，B和C各付514.29元

**场景3：部分成员参与**
1. 添加账单：200元，打车
2. 选择"指定成员"，只选择A和B
3. 检查分摊：A和B各付100元，C不参与

## 性能测试

### 1. 压力测试

使用 Apache Bench (ab) 测试：

```bash
# 安装 ab
# macOS: 已内置
# Ubuntu: sudo apt-get install apache2-utils

# 测试健康检查接口
ab -n 1000 -c 10 http://localhost:3000/health

# 测试账单列表接口
ab -n 100 -c 5 -H "Content-Type: application/json" \
   http://localhost:3000/api/bill/travel/1
```

### 2. 数据库性能

```sql
-- 检查慢查询
SHOW VARIABLES LIKE 'slow_query%';

-- 分析查询性能
EXPLAIN SELECT * FROM bills WHERE travel_id = 1;

-- 添加索引（如果需要）
CREATE INDEX idx_travel_date ON bills(travel_id, expense_date);
```

## 自动化测试

### 单元测试（可选）

创建 `server/tests/` 目录，使用 Jest 或 Mocha：

```javascript
// server/tests/settlement.test.js
const { optimizePayments } = require('../services/settlementService');

describe('结算算法测试', () => {
  test('应该生成最少转账笔数', () => {
    const debts = {
      'A': 100,
      'B': -50,
      'C': -50
    };
    const result = optimizePayments(debts);
    expect(result.length).toBe(2);
  });
});
```

## 测试报告模板

```
测试日期：2024-XX-XX
测试人员：XXX
测试环境：本地开发环境

功能测试：
✅ 创建旅行团 - 通过
✅ 添加账单 - 通过
✅ 结算算法 - 通过
❌ 图片上传 - 失败（原因：...）

性能测试：
- 接口响应时间：平均 150ms
- 并发测试：10用户同时记账，无数据丢失

问题记录：
1. [P0] 图片上传失败
2. [P1] 结算算法在边界情况下计算有误
```


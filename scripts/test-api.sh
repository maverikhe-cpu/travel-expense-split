#!/bin/bash
# API 测试脚本

BASE_URL="http://localhost:3000/api"

echo "=== 测试旅行费用分摊 API ==="
echo ""

# 1. 健康检查
echo "1. 健康检查..."
curl -s http://localhost:3000/health | jq .
echo ""

# 2. 用户登录
echo "2. 用户登录..."
USER_RESPONSE=$(curl -s -X POST $BASE_URL/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "openid": "test_openid_001",
    "nickname": "测试用户",
    "avatar": "https://example.com/avatar.jpg"
  }')
echo $USER_RESPONSE | jq .
USER_ID=$(echo $USER_RESPONSE | jq -r '.data.user_id')
echo "用户ID: $USER_ID"
echo ""

# 3. 创建旅行团
echo "3. 创建旅行团..."
TRAVEL_RESPONSE=$(curl -s -X POST $BASE_URL/travel/create \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"测试旅行\",
    \"destination\": \"北京\",
    \"start_date\": \"2024-02-01\",
    \"end_date\": \"2024-02-07\",
    \"budget\": 5000,
    \"creator_id\": $USER_ID
  }")
echo $TRAVEL_RESPONSE | jq .
TRAVEL_ID=$(echo $TRAVEL_RESPONSE | jq -r '.data.travel_id')
INVITE_CODE=$(echo $TRAVEL_RESPONSE | jq -r '.data.invite_code')
echo "旅行团ID: $TRAVEL_ID"
echo "邀请码: $INVITE_CODE"
echo ""

# 4. 获取旅行团详情
echo "4. 获取旅行团详情..."
curl -s $BASE_URL/travel/$TRAVEL_ID | jq .
echo ""

# 5. 创建账单
echo "5. 创建账单..."
BILL_RESPONSE=$(curl -s -X POST $BASE_URL/bill/create \
  -H "Content-Type: application/json" \
  -d "{
    \"travel_id\": $TRAVEL_ID,
    \"amount\": 300,
    \"category\": \"餐饮\",
    \"payer_id\": $USER_ID,
    \"expense_date\": \"2024-02-01\",
    \"split_type\": \"equal\",
    \"participants\": \"[{\\\"user_id\\\":$USER_ID,\\\"selected\\\":true,\\\"share\\\":1}]\",
    \"note\": \"测试账单\"
  }")
echo $BILL_RESPONSE | jq .
BILL_ID=$(echo $BILL_RESPONSE | jq -r '.data.bill_id')
echo "账单ID: $BILL_ID"
echo ""

# 6. 获取账单列表
echo "6. 获取账单列表..."
curl -s $BASE_URL/bill/travel/$TRAVEL_ID | jq .
echo ""

# 7. 获取结算方案
echo "7. 获取最优结算方案..."
curl -s $BASE_URL/settlement/optimize/$TRAVEL_ID | jq .
echo ""

# 8. 获取债务看板
echo "8. 获取债务看板..."
curl -s $BASE_URL/settlement/dashboard/$TRAVEL_ID/$USER_ID | jq .
echo ""

echo "=== 测试完成 ==="


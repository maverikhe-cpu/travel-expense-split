#!/bin/bash
# 数据库初始化脚本

DB_NAME="travel_expense_split"
DB_USER="${DB_USER:-root}"
DB_PASSWORD="${DB_PASSWORD:-}"

echo "=== 初始化数据库 ==="

# 读取密码
if [ -z "$DB_PASSWORD" ]; then
    read -sp "请输入 MySQL root 密码: " DB_PASSWORD
    echo ""
fi

# 创建数据库
echo "1. 创建数据库..."
mysql -u $DB_USER -p$DB_PASSWORD <<EOF
CREATE DATABASE IF NOT EXISTS $DB_NAME DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
SHOW DATABASES LIKE '$DB_NAME';
EOF

if [ $? -eq 0 ]; then
    echo "✓ 数据库创建成功"
else
    echo "✗ 数据库创建失败"
    exit 1
fi

# 导入表结构
echo ""
echo "2. 导入表结构..."
mysql -u $DB_USER -p$DB_PASSWORD $DB_NAME < "$(dirname "$0")/../database/schema.sql"

if [ $? -eq 0 ]; then
    echo "✓ 表结构导入成功"
else
    echo "✗ 表结构导入失败"
    exit 1
fi

# 显示表
echo ""
echo "3. 验证表结构..."
mysql -u $DB_USER -p$DB_PASSWORD $DB_NAME -e "SHOW TABLES;"

echo ""
echo "=== 数据库初始化完成 ==="


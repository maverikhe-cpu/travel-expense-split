#!/bin/bash
# 准备 GitHub 仓库的脚本

echo "=== 准备 GitHub 仓库 ==="
echo ""

# 检查是否已有 Git 仓库
if [ -d .git ]; then
    echo "✓ Git 仓库已存在"
else
    echo "初始化 Git 仓库..."
    git init
    echo "✓ Git 仓库初始化完成"
fi

# 添加所有文件
echo ""
echo "添加文件到 Git..."
git add .

# 检查是否有未提交的更改
if git diff --staged --quiet; then
    echo "✓ 没有需要提交的更改"
else
    echo "提交更改..."
    git commit -m "Initial commit: Travel expense split app for Zeabur deployment"
    echo "✓ 更改已提交"
fi

# 显示当前分支
CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "main")
if [ -z "$CURRENT_BRANCH" ]; then
    git branch -M main
    CURRENT_BRANCH="main"
fi

echo ""
echo "当前分支: $CURRENT_BRANCH"
echo ""
echo "=== 下一步操作 ==="
echo ""
echo "1. 在 GitHub 创建仓库："
echo "   访问：https://github.com/new"
echo "   仓库名：travel-expense-split"
echo "   不要勾选任何初始化选项"
echo ""
echo "2. 添加远程仓库并推送："
echo "   git remote add origin https://github.com/YOUR_USERNAME/travel-expense-split.git"
echo "   git push -u origin $CURRENT_BRANCH"
echo ""
echo "3. 如果遇到认证问题，使用 Personal Access Token 或 SSH"
echo ""


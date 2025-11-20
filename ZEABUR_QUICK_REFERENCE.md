# Zeabur 部署快速参考

## 📋 需要手动操作的步骤

### 1. GitHub 操作（5分钟）

```bash
# 1. 初始化 Git（如果还没有）
git init
git add .
git commit -m "Initial commit"

# 2. 在 GitHub 创建仓库（网页操作）
# 访问：https://github.com/new
# 创建名为 travel-expense-split 的仓库

# 3. 推送代码
git remote add origin https://github.com/YOUR_USERNAME/travel-expense-split.git
git branch -M main
git push -u origin main
```

### 2. Zeabur 操作（10分钟）

#### 2.1 创建项目
- 访问：https://zeabur.com
- 使用 GitHub 登录
- 创建新项目：`travel-expense-split`

#### 2.2 部署后端服务
- 点击 **+ New Service** → **Deploy from GitHub**
- 选择你的仓库
- **重要设置**：
  - Root Directory: `server`
  - Start Command: `npm start`
  - Port: `3000`

#### 2.3 配置环境变量
在后端服务设置中添加：

```
NODE_ENV=production
PORT=3000
JWT_SECRET=（使用 openssl rand -base64 32 生成）
```

#### 2.4 创建数据库
- 点击 **+ New Service** → **Database** → **MySQL**
- 等待创建完成
- 在 MySQL 服务中，点击 **Link Service** 连接到后端服务

#### 2.5 更新数据库环境变量
在后端服务中添加（Zeabur 可能已自动添加）：

```
DB_HOST=${MYSQL_HOST}
DB_PORT=${MYSQL_PORT}
DB_USER=${MYSQL_USER}
DB_PASSWORD=${MYSQL_PASSWORD}
DB_NAME=${MYSQL_DATABASE}
```

#### 2.6 获取域名
- 在后端服务页面找到分配的域名
- 格式：`https://travel-expense-split-xxxxx.zeabur.app`

### 3. 小程序配置（5分钟）

#### 3.1 更新 baseUrl
编辑 `miniprogram/app.js`：

```javascript
baseUrl: 'https://你的Zeabur域名/api'
```

#### 3.2 配置微信服务器域名
- 访问：https://mp.weixin.qq.com
- 开发 → 开发管理 → 开发设置 → 服务器域名
- 添加你的 Zeabur 域名到：
  - request合法域名
  - uploadFile合法域名

## ✅ 检查清单

- [ ] 代码已推送到 GitHub
- [ ] Zeabur 服务已部署
- [ ] Root Directory 设置为 `server`
- [ ] 环境变量已配置
- [ ] MySQL 数据库已创建并连接
- [ ] 服务域名已获取
- [ ] 健康检查通过：`https://你的域名/health`
- [ ] 小程序 baseUrl 已更新
- [ ] 微信服务器域名已配置

## 🧪 测试

```bash
# 测试健康检查
curl https://你的域名/health

# 应该返回：{"status":"ok","timestamp":"..."}
```

## 📚 详细文档

- 完整步骤：查看 [DEPLOY_STEPS.md](./DEPLOY_STEPS.md)
- Zeabur 指南：查看 [ZEABUR_DEPLOY.md](./ZEABUR_DEPLOY.md)


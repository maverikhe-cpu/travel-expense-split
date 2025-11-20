# Zeabur 部署指南

本指南将帮助你通过 GitHub 将后端应用部署到 Zeabur 平台。

## 📋 前置要求

- [ ] GitHub 账号
- [ ] Zeabur 账号（注册：https://zeabur.com）
- [ ] 已准备好 MySQL 数据库（可以使用 Zeabur 的数据库服务或外部数据库）

## 🚀 部署步骤

### 步骤 1：准备 GitHub 仓库

#### 1.1 初始化 Git 仓库（如果还没有）

```bash
# 在项目根目录执行
git init
git add .
git commit -m "Initial commit: Travel expense split app"
```

#### 1.2 创建 GitHub 仓库

1. 登录 GitHub
2. 点击右上角 **+** → **New repository**
3. 填写仓库信息：
   - **Repository name**: `travel-expense-split`（或你喜欢的名字）
   - **Description**: 旅行费用分摊小程序后端
   - **Visibility**: 选择 Public 或 Private
   - **不要**勾选 "Initialize this repository with a README"（因为已有代码）
4. 点击 **Create repository**

#### 1.3 推送代码到 GitHub

GitHub 会显示推送命令，在项目根目录执行：

```bash
# 添加远程仓库（替换 YOUR_USERNAME 和 YOUR_REPO_NAME）
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 推送代码
git branch -M main
git push -u origin main
```

**注意**：如果遇到认证问题，可以使用 GitHub Personal Access Token 或 SSH。

### 步骤 2：在 Zeabur 创建项目

#### 2.1 登录 Zeabur

1. 访问 https://zeabur.com
2. 点击 **Sign in with GitHub** 使用 GitHub 账号登录
3. 授权 Zeabur 访问你的 GitHub 仓库

#### 2.2 创建新项目

1. 登录后，点击 **New Project** 或 **+ New Project**
2. 输入项目名称：`travel-expense-split`
3. 点击 **Create**

### 步骤 3：部署后端服务

#### 3.1 从 GitHub 导入服务

1. 在项目页面，点击 **+ New Service**
2. 选择 **Deploy from GitHub**
3. 在仓库列表中找到你的 `travel-expense-split` 仓库
4. 点击仓库名称

#### 3.2 配置服务

Zeabur 会自动检测项目类型。需要手动配置：

1. **Root Directory**: 设置为 `server`
   - 在服务设置中找到 **Root Directory** 或 **Working Directory**
   - 输入：`server`

2. **Build Command**（如果需要）:
   ```
   npm install
   ```

3. **Start Command**:
   ```
   npm start
   ```

4. **Port**: `3000`（Zeabur 会自动检测）

#### 3.3 配置环境变量

在服务设置中找到 **Environment Variables**，添加以下变量：

```
NODE_ENV=production
PORT=3000
DB_HOST=your_db_host
DB_PORT=3306
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=travel_expense_split
JWT_SECRET=your_random_jwt_secret_key
WX_APPID=your_wechat_appid
WX_SECRET=your_wechat_secret
```

**重要**：
- `DB_HOST` 等数据库配置需要等数据库服务创建后再填写
- `JWT_SECRET` 应该是一个随机字符串（可以使用 `openssl rand -base64 32` 生成）

### 步骤 4：创建 MySQL 数据库（使用 Zeabur 数据库服务）

#### 4.1 添加数据库服务

1. 在项目页面，点击 **+ New Service**
2. 选择 **Database** → **MySQL**
3. 等待数据库创建完成（通常需要 1-2 分钟）

#### 4.2 获取数据库连接信息

1. 点击创建的 MySQL 服务
2. 在 **Connection Info** 或 **Environment Variables** 中查看：
   - `MYSQL_HOST`
   - `MYSQL_PORT`
   - `MYSQL_USER`
   - `MYSQL_PASSWORD`
   - `MYSQL_DATABASE`

#### 4.3 连接数据库到后端服务

1. 在 MySQL 服务页面，找到 **Connected Services** 或 **Link Service**
2. 选择你的后端服务
3. Zeabur 会自动添加数据库连接的环境变量

#### 4.4 更新后端服务环境变量

回到后端服务设置，更新环境变量：

```
DB_HOST=${MYSQL_HOST}  # 或直接使用 Zeabur 提供的变量名
DB_PORT=${MYSQL_PORT}
DB_USER=${MYSQL_USER}
DB_PASSWORD=${MYSQL_PASSWORD}
DB_NAME=${MYSQL_DATABASE}
```

**注意**：Zeabur 可能会自动注入这些变量，检查一下是否已经存在。

#### 4.5 初始化数据库表结构

需要手动执行 SQL 脚本初始化表结构：

**方法 1：使用 Zeabur 数据库控制台**

1. 在 MySQL 服务页面，找到 **Database Console** 或 **phpMyAdmin**
2. 打开数据库控制台
3. 复制 `database/schema.sql` 的内容
4. 在控制台中执行 SQL

**方法 2：使用本地 MySQL 客户端连接**

1. 在 MySQL 服务页面获取连接信息
2. 使用本地 MySQL 客户端连接：
   ```bash
   mysql -h <DB_HOST> -P <DB_PORT> -u <DB_USER> -p<DB_PASSWORD> <DB_NAME> < database/schema.sql
   ```

**方法 3：在应用启动时自动初始化（推荐）**

我可以为你创建一个初始化脚本，在应用首次启动时自动创建表结构。

### 步骤 5：配置域名和 HTTPS

#### 5.1 获取服务域名

1. 部署完成后，Zeabur 会自动分配一个域名
2. 格式类似：`travel-expense-split-xxx.zeabur.app`
3. 在服务页面可以找到这个域名

#### 5.2 配置自定义域名（可选）

1. 在服务设置中找到 **Domains**
2. 点击 **Add Domain**
3. 输入你的域名（如：`api.yourdomain.com`）
4. 按照提示配置 DNS 记录

### 步骤 6：更新小程序配置

#### 6.1 获取后端 API 地址

在 Zeabur 服务页面找到分配的域名，例如：
```
https://travel-expense-split-xxx.zeabur.app
```

#### 6.2 修改小程序配置

编辑 `miniprogram/app.js`：

```javascript
globalData: {
  baseUrl: 'https://travel-expense-split-xxx.zeabur.app/api'
}
```

#### 6.3 配置微信小程序服务器域名

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入 **开发** → **开发管理** → **开发设置**
3. 在 **服务器域名** 中配置：
   - **request合法域名**：`https://travel-expense-split-xxx.zeabur.app`
   - **uploadFile合法域名**：`https://travel-expense-split-xxx.zeabur.app`

### 步骤 7：测试部署

#### 7.1 测试健康检查

在浏览器访问：
```
https://travel-expense-split-xxx.zeabur.app/health
```

应该返回：
```json
{"status":"ok","timestamp":"..."}
```

#### 7.2 测试 API

```bash
# 测试用户登录接口
curl https://travel-expense-split-xxx.zeabur.app/api/user/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"openid":"test","nickname":"测试"}'
```

#### 7.3 在小程序中测试

1. 在微信开发者工具中重新编译
2. 测试创建旅行团、添加账单等功能
3. 检查控制台是否有错误

## 🔧 常见问题

### 问题 1：部署失败 - 找不到 server 目录

**解决**：确保在服务设置中设置了 **Root Directory** 为 `server`

### 问题 2：数据库连接失败

**检查**：
1. 环境变量是否正确配置
2. 数据库服务是否已启动
3. 数据库表结构是否已初始化

### 问题 3：端口错误

**解决**：确保 `PORT` 环境变量设置为 `3000`，Zeabur 会自动映射

### 问题 4：静态文件无法访问

**解决**：检查 `uploads` 目录权限，确保应用有写权限

## 📝 后续维护

### 更新代码

1. 在本地修改代码
2. 提交到 GitHub：
   ```bash
   git add .
   git commit -m "Update: ..."
   git push
   ```
3. Zeabur 会自动检测并重新部署

### 查看日志

1. 在 Zeabur 服务页面
2. 点击 **Logs** 标签
3. 查看实时日志

### 环境变量管理

1. 在服务设置中修改环境变量
2. 修改后服务会自动重启

### 数据库备份

建议定期备份数据库：
1. 使用 Zeabur 的数据库备份功能（如果有）
2. 或使用 `mysqldump` 导出数据

## 🎉 完成！

部署完成后，你的后端服务应该可以通过 Zeabur 提供的域名访问了。

记得：
- ✅ 初始化数据库表结构
- ✅ 配置小程序中的 `baseUrl`
- ✅ 在微信公众平台配置服务器域名
- ✅ 测试所有功能

如有问题，查看 Zeabur 的日志或联系支持。


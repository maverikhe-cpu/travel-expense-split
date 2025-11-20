# 安装和部署指南

## 环境要求

- Node.js >= 14.0.0
- MySQL >= 5.7
- 微信开发者工具

## 后端部署

### 1. 安装依赖

```bash
cd server
npm install
```

### 2. 配置数据库

创建 MySQL 数据库：

```sql
CREATE DATABASE travel_expense_split DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

执行数据库脚本：

```bash
mysql -u root -p travel_expense_split < ../database/schema.sql
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库连接等信息：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=travel_expense_split
PORT=3000
```

### 4. 创建上传目录

```bash
mkdir -p server/uploads
```

### 5. 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

服务运行在 `http://localhost:3000`

## 小程序配置

### 1. 导入项目

1. 打开微信开发者工具
2. 选择"导入项目"
3. 选择 `miniprogram` 目录
4. 填写 AppID（测试可以使用测试号）

### 2. 配置后端地址

编辑 `miniprogram/app.js`，修改 `baseUrl`：

```javascript
globalData: {
  baseUrl: 'http://your-server-ip:3000/api' // 修改为实际的后端地址
}
```

**注意**：如果后端部署在服务器上，需要：
- 配置 HTTPS（小程序要求）
- 在微信公众平台配置服务器域名
- 本地开发可以使用"不校验合法域名"选项

### 3. 配置 AppID

编辑 `miniprogram/project.config.json`，修改 `appid` 为你的小程序 AppID。

## 测试

### 1. 测试后端接口

```bash
curl http://localhost:3000/health
```

应该返回：
```json
{"status":"ok","timestamp":"..."}
```

### 2. 测试小程序

1. 在微信开发者工具中编译项目
2. 点击"创建旅行团"测试基本功能
3. 检查控制台是否有错误

## 常见问题

### 1. 数据库连接失败

- 检查 MySQL 服务是否启动
- 检查 `.env` 中的数据库配置是否正确
- 检查数据库用户权限

### 2. 小程序无法连接后端

- 检查后端服务是否启动
- 检查 `baseUrl` 配置是否正确
- 本地开发时，在微信开发者工具中勾选"不校验合法域名"

### 3. 图片上传失败

- 检查 `server/uploads` 目录是否存在且有写权限
- 检查 `multer` 配置是否正确

## 生产环境部署

### 1. 使用 PM2 管理进程

```bash
npm install -g pm2
pm2 start server/app.js --name travel-expense-split
```

### 2. 配置 Nginx 反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 3. 配置 HTTPS

小程序要求使用 HTTPS，可以使用 Let's Encrypt 免费证书。

### 4. 配置微信小程序服务器域名

在微信公众平台 -> 开发 -> 开发管理 -> 开发设置 -> 服务器域名中配置：
- request合法域名：`https://your-domain.com`
- uploadFile合法域名：`https://your-domain.com`


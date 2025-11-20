# 快速开始指南

## 5分钟本地测试

### 步骤1：启动后端（2分钟）

```bash
# 1. 进入后端目录
cd server

# 2. 安装依赖
npm install

# 3. 配置数据库（如果没有MySQL，可以使用SQLite简化测试）
# 创建数据库
mysql -u root -p
CREATE DATABASE travel_expense_split;
EXIT;

# 4. 导入表结构
mysql -u root -p travel_expense_split < ../database/schema.sql

# 5. 创建 .env 文件
cat > .env << EOF
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=travel_expense_split
JWT_SECRET=test_secret_key
EOF

# 6. 创建上传目录
mkdir -p uploads

# 7. 启动服务
npm start
```

看到 `服务器运行在 http://localhost:3000` 表示成功！

### 步骤2：测试API（1分钟）

打开新终端：

```bash
# 测试健康检查
curl http://localhost:3000/health

# 应该返回：{"status":"ok","timestamp":"..."}
```

### 步骤3：配置小程序（2分钟）

1. **打开微信开发者工具**
   - 选择"导入项目"
   - 项目目录选择：`miniprogram` 文件夹
   - AppID：使用测试号或你的AppID

2. **修改后端地址**
   - 打开 `miniprogram/app.js`
   - 修改第4行的 `baseUrl`：
   ```javascript
   baseUrl: 'http://localhost:3000/api'
   ```
   - 如果后端在服务器上，改为：`https://your-domain.com/api`

3. **本地开发设置**
   - 在微信开发者工具中
   - 点击右上角"详情"
   - 勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"

4. **编译运行**
   - 点击"编译"按钮
   - 如果看到首页，说明连接成功！

## 完整测试流程

### 测试场景：3人旅行记账

1. **创建旅行团**
   - 打开小程序
   - 点击"创建旅行团"
   - 填写：名称="测试旅行"，目的地="北京"
   - 点击"创建"

2. **添加成员**（需要2个微信账号）
   - 在旅行团详情页复制邀请码
   - 用另一个微信账号打开小程序
   - 输入邀请码加入

3. **添加账单**
   - 回到第一个账号
   - 点击"+ 记一笔"
   - 金额：300
   - 分类：餐饮
   - 分摊方式：均摊
   - 选择所有成员
   - 提交

4. **查看结算**
   - 切换到"结算"标签
   - 应该看到：支付人应收200元，其他2人各应付100元
   - 查看"最优结算方案"：应该显示2笔转账

## 常见问题快速解决

### 问题1：后端启动失败

```bash
# 检查端口是否被占用
lsof -i :3000

# 如果被占用，修改 .env 中的 PORT
# 或者杀死占用进程
kill -9 <PID>
```

### 问题2：数据库连接失败

```bash
# 检查MySQL是否运行
sudo systemctl status mysql

# 测试连接
mysql -u root -p

# 检查 .env 配置是否正确
cat server/.env
```

### 问题3：小程序无法连接后端

1. **检查后端是否运行**
   ```bash
   curl http://localhost:3000/health
   ```

2. **检查 baseUrl 配置**
   - 确保 `miniprogram/app.js` 中的 `baseUrl` 正确
   - 本地开发使用：`http://localhost:3000/api`
   - 或使用本机IP：`http://192.168.x.x:3000/api`

3. **检查开发者工具设置**
   - 确保勾选了"不校验合法域名"

### 问题4：图片上传失败

```bash
# 检查上传目录权限
ls -la server/uploads

# 如果没有目录，创建它
mkdir -p server/uploads
chmod 755 server/uploads
```

## 生产环境快速部署

### 使用 Docker（推荐）

创建 `docker-compose.yml`：

```yaml
version: '3.8'
services:
  app:
    build: ./server
    ports:
      - "3000:3000"
    environment:
      - DB_HOST=db
      - DB_USER=travel_user
      - DB_PASSWORD=your_password
      - DB_NAME=travel_expense_split
    depends_on:
      - db
    volumes:
      - ./server/uploads:/app/uploads

  db:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=root_password
      - MYSQL_DATABASE=travel_expense_split
      - MYSQL_USER=travel_user
      - MYSQL_PASSWORD=your_password
    volumes:
      - db_data:/var/lib/mysql
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql

volumes:
  db_data:
```

启动：

```bash
docker-compose up -d
```

### 使用 PM2（传统方式）

```bash
# 1. 安装 PM2
npm install -g pm2

# 2. 启动应用
cd server
pm2 start app.js --name travel-expense-split

# 3. 设置开机自启
pm2 startup
pm2 save
```

## 下一步

- 查看 [TESTING.md](./TESTING.md) 了解详细测试方法
- 查看 [DEPLOY.md](./DEPLOY.md) 了解生产环境部署
- 查看 [INSTALL.md](./INSTALL.md) 了解完整安装步骤

## 需要帮助？

1. 检查日志：
   ```bash
   # 后端日志
   cd server
   npm start  # 查看控制台输出
   
   # 小程序日志
   # 在微信开发者工具中查看"调试器" → "Console"
   ```

2. 检查数据库：
   ```sql
   -- 查看表
   SHOW TABLES;
   
   -- 查看数据
   SELECT * FROM travels;
   SELECT * FROM bills;
   ```

3. 常见错误码：
   - `ECONNREFUSED`: 后端服务未启动
   - `ER_ACCESS_DENIED`: 数据库用户名或密码错误
   - `EADDRINUSE`: 端口被占用


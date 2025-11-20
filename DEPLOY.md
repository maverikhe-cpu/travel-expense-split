# 部署指南

## 部署架构

```
用户 → 微信小程序 → HTTPS → Nginx → Node.js后端 → MySQL数据库
```

## 一、服务器准备

### 1. 服务器要求

- **操作系统**：Ubuntu 20.04 LTS 或 CentOS 7+
- **CPU**：2核以上
- **内存**：4GB以上
- **硬盘**：20GB以上
- **网络**：公网IP，开放80和443端口

### 2. 安装基础软件

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Node.js (使用 nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# 安装 MySQL
sudo apt install mysql-server -y
sudo mysql_secure_installation

# 安装 Nginx
sudo apt install nginx -y

# 安装 PM2（进程管理）
npm install -g pm2
```

## 二、数据库部署

### 1. 创建数据库

```bash
# 登录MySQL
sudo mysql -u root -p

# 创建数据库
CREATE DATABASE travel_expense_split DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 创建用户（可选，建议使用独立用户）
CREATE USER 'travel_user'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON travel_expense_split.* TO 'travel_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 2. 导入表结构

```bash
mysql -u travel_user -p travel_expense_split < database/schema.sql
```

### 3. 配置MySQL

```bash
# 编辑配置文件
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf

# 确保以下配置
[mysqld]
max_connections = 200
innodb_buffer_pool_size = 1G
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci

# 重启MySQL
sudo systemctl restart mysql
```

## 三、后端部署

### 1. 上传代码

```bash
# 方式1：使用 Git
cd /var/www
git clone your-repo-url travel_expense_split
cd travel_expense_split

# 方式2：使用 SCP
scp -r travel_expense_split user@server:/var/www/
```

### 2. 安装依赖

```bash
cd /var/www/travel_expense_split/server
npm install --production
```

### 3. 配置环境变量

```bash
# 创建 .env 文件
nano .env
```

```env
NODE_ENV=production
PORT=3000

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=travel_user
DB_PASSWORD=your_strong_password
DB_NAME=travel_expense_split

# JWT密钥（生成随机字符串）
JWT_SECRET=your_random_jwt_secret_key_here

# 微信小程序配置
WX_APPID=your_wechat_appid
WX_SECRET=your_wechat_secret

# 文件上传
UPLOAD_DIR=/var/www/travel_expense_split/server/uploads
MAX_FILE_SIZE=5242880
```

### 4. 创建上传目录

```bash
mkdir -p /var/www/travel_expense_split/server/uploads
chmod 755 /var/www/travel_expense_split/server/uploads
```

### 5. 使用 PM2 启动

```bash
cd /var/www/travel_expense_split/server

# 启动应用
pm2 start app.js --name travel-expense-split

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status
pm2 logs travel-expense-split
```

### 6. PM2 配置文件（可选）

创建 `ecosystem.config.js`：

```javascript
module.exports = {
  apps: [{
    name: 'travel-expense-split',
    script: 'app.js',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    max_memory_restart: '1G'
  }]
};
```

使用配置文件启动：
```bash
pm2 start ecosystem.config.js
```

## 四、Nginx 配置

### 1. 创建配置文件

```bash
sudo nano /etc/nginx/sites-available/travel-expense-split
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL证书配置
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 上传文件大小限制
    client_max_body_size 10M;

    # 反向代理到 Node.js
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 静态文件（上传的图片）
    location /uploads {
        alias /var/www/travel_expense_split/server/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

### 2. 启用配置

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/travel-expense-split /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

## 五、SSL 证书（Let's Encrypt）

### 1. 安装 Certbot

```bash
sudo apt install certbot python3-certbot-nginx -y
```

### 2. 获取证书

```bash
sudo certbot --nginx -d your-domain.com
```

### 3. 自动续期

证书会自动续期，可以测试：

```bash
sudo certbot renew --dry-run
```

## 六、微信小程序配置

### 1. 配置服务器域名

登录 [微信公众平台](https://mp.weixin.qq.com/)：

1. 进入 **开发** → **开发管理** → **开发设置**
2. 在 **服务器域名** 中配置：
   - **request合法域名**：`https://your-domain.com`
   - **uploadFile合法域名**：`https://your-domain.com`
   - **downloadFile合法域名**：`https://your-domain.com`

### 2. 修改小程序配置

编辑 `miniprogram/app.js`：

```javascript
globalData: {
  baseUrl: 'https://your-domain.com/api'
}
```

### 3. 上传代码

1. 在微信开发者工具中点击 **上传**
2. 填写版本号和项目备注
3. 登录微信公众平台提交审核

## 七、监控和日志

### 1. PM2 监控

```bash
# 安装监控模块
pm2 install pm2-logrotate

# 配置日志轮转
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### 2. 系统监控

安装监控工具（可选）：

```bash
# 安装 htop
sudo apt install htop -y

# 查看系统资源
htop
```

### 3. 日志查看

```bash
# PM2 日志
pm2 logs travel-expense-split

# Nginx 日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# MySQL 日志
sudo tail -f /var/log/mysql/error.log
```

## 八、备份策略

### 1. 数据库备份

创建备份脚本 `backup.sh`：

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/travel_expense_split"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# 备份数据库
mysqldump -u travel_user -p travel_expense_split > $BACKUP_DIR/db_$DATE.sql

# 备份上传的文件
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/travel_expense_split/server/uploads

# 删除7天前的备份
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

设置定时任务：

```bash
# 编辑 crontab
crontab -e

# 每天凌晨2点备份
0 2 * * * /path/to/backup.sh
```

### 2. 代码备份

使用 Git 版本控制，定期推送到远程仓库。

## 九、安全加固

### 1. 防火墙配置

```bash
# 安装 UFW
sudo apt install ufw -y

# 允许 SSH、HTTP、HTTPS
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 启用防火墙
sudo ufw enable
```

### 2. 数据库安全

- 使用强密码
- 限制数据库用户权限
- 禁止 root 远程登录

### 3. 应用安全

- 定期更新依赖：`npm audit fix`
- 使用环境变量存储敏感信息
- 启用 HTTPS
- 限制文件上传类型和大小

## 十、性能优化

### 1. 启用 Gzip 压缩

在 Nginx 配置中添加：

```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
gzip_min_length 1000;
```

### 2. 数据库优化

```sql
-- 添加索引
CREATE INDEX idx_bills_travel_date ON bills(travel_id, expense_date);
CREATE INDEX idx_members_travel ON travel_members(travel_id, status);

-- 定期优化表
OPTIMIZE TABLE bills;
```

### 3. Redis 缓存（可选）

安装 Redis 缓存常用查询：

```bash
sudo apt install redis-server -y
```

## 十一、故障排查

### 常见问题

1. **服务无法启动**
   ```bash
   # 检查端口占用
   sudo netstat -tlnp | grep 3000
   
   # 查看 PM2 日志
   pm2 logs travel-expense-split
   ```

2. **数据库连接失败**
   ```bash
   # 测试连接
   mysql -u travel_user -p -h localhost travel_expense_split
   
   # 检查 MySQL 状态
   sudo systemctl status mysql
   ```

3. **Nginx 502 错误**
   ```bash
   # 检查后端服务
   curl http://localhost:3000/health
   
   # 检查 Nginx 错误日志
   sudo tail -f /var/log/nginx/error.log
   ```

4. **小程序无法连接**
   - 检查服务器域名是否配置
   - 检查 HTTPS 证书是否有效
   - 检查防火墙规则

## 十二、回滚方案

### 1. 代码回滚

```bash
# 使用 Git
cd /var/www/travel_expense_split
git log  # 查看提交历史
git checkout <commit-hash>
pm2 restart travel-expense-split
```

### 2. 数据库回滚

```bash
# 恢复备份
mysql -u travel_user -p travel_expense_split < /var/backups/db_backup.sql
```

## 部署检查清单

- [ ] 服务器环境准备完成
- [ ] 数据库创建并导入表结构
- [ ] 后端代码部署并配置环境变量
- [ ] PM2 启动服务并设置自启
- [ ] Nginx 配置并启用 HTTPS
- [ ] SSL 证书配置完成
- [ ] 微信小程序服务器域名配置
- [ ] 备份脚本配置完成
- [ ] 防火墙规则配置
- [ ] 监控和日志配置
- [ ] 性能测试通过
- [ ] 安全加固完成

部署完成后，访问 `https://your-domain.com/health` 验证服务是否正常运行。


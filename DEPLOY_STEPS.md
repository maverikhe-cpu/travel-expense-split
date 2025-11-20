# 🚀 Zeabur 部署步骤（详细版）

## 第一步：准备 GitHub 仓库

### 1.1 检查 Git 状态

```bash
# 在项目根目录执行
cd /Users/mingjiehe/Desktop/development/travel_expense_split

# 检查是否已有 Git 仓库
git status
```

如果显示 "not a git repository"，执行：

```bash
git init
git add .
git commit -m "Initial commit: Travel expense split app for Zeabur deployment"
```

### 1.2 创建 GitHub 仓库

**手动操作步骤**：

1. 打开浏览器，访问 https://github.com
2. 登录你的 GitHub 账号
3. 点击右上角的 **+** 号，选择 **New repository**
4. 填写仓库信息：
   - **Repository name**: `travel-expense-split`（或你喜欢的名字）
   - **Description**: `旅行费用分摊小程序后端服务`
   - **Visibility**: 
     - 选择 **Public**（免费，任何人都能看到代码）
     - 或选择 **Private**（私有，只有你能看到）
   - **重要**：不要勾选任何初始化选项（README、.gitignore、license）
5. 点击绿色的 **Create repository** 按钮

### 1.3 推送代码到 GitHub

GitHub 创建仓库后会显示推送命令，**复制并执行**：

```bash
# 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/travel-expense-split.git

# 推送代码
git branch -M main
git push -u origin main
```

**如果遇到认证问题**：

- **方式1**：使用 Personal Access Token
  1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
  2. Generate new token (classic)
  3. 勾选 `repo` 权限
  4. 生成后复制 token
  5. 推送时使用 token 作为密码：
     ```bash
     git push -u origin main
     # Username: 你的GitHub用户名
     # Password: 粘贴你的token
     ```

- **方式2**：使用 SSH（推荐）
  ```bash
  # 生成 SSH key（如果还没有）
  ssh-keygen -t ed25519 -C "your_email@example.com"
  
  # 复制公钥
  cat ~/.ssh/id_ed25519.pub
  
  # 在 GitHub → Settings → SSH and GPG keys → New SSH key 添加
  
  # 使用 SSH URL
  git remote set-url origin git@github.com:YOUR_USERNAME/travel-expense-split.git
  git push -u origin main
  ```

## 第二步：在 Zeabur 创建项目

### 2.1 注册/登录 Zeabur

**手动操作步骤**：

1. 打开浏览器，访问 https://zeabur.com
2. 点击右上角的 **Sign In** 或 **Get Started**
3. 选择 **Sign in with GitHub**
4. 授权 Zeabur 访问你的 GitHub 账号
5. 完成注册/登录

### 2.2 创建新项目

**手动操作步骤**：

1. 登录后，在 Zeabur 控制台点击 **+ New Project** 或 **Create Project**
2. 输入项目名称：`travel-expense-split`
3. 点击 **Create** 或 **Create Project**

## 第三步：部署后端服务

### 3.1 从 GitHub 导入服务

**手动操作步骤**：

1. 在项目页面，点击 **+ New Service** 或 **Add Service**
2. 选择 **Deploy from GitHub** 或 **Import from GitHub**
3. 在仓库列表中找到你的 `travel-expense-split` 仓库
4. 点击仓库名称或 **Deploy** 按钮

### 3.2 配置服务设置

**手动操作步骤**：

1. 等待 Zeabur 检测项目类型（通常会自动识别为 Node.js）
2. 在服务设置页面，找到以下配置项：

   **Root Directory**（重要！）：
   - 找到 **Root Directory** 或 **Working Directory** 设置
   - 输入：`server`
   - 这告诉 Zeabur 后端代码在 `server` 目录下

   **Build Command**（通常自动检测）：
   - 应该显示：`npm install` 或 `npm ci`
   - 如果为空，填写：`npm install`

   **Start Command**（通常自动检测）：
   - 应该显示：`npm start`
   - 如果为空，填写：`npm start`

   **Port**：
   - 应该自动检测为：`3000`
   - 如果为空，填写：`3000`

3. 点击 **Deploy** 或 **Save** 开始部署

### 3.3 配置环境变量

**手动操作步骤**：

1. 在服务设置页面，找到 **Environment Variables** 或 **Env** 标签
2. 点击 **Add Variable** 或 **+** 按钮
3. 逐个添加以下环境变量：

   ```
   NODE_ENV = production
   PORT = 3000
   JWT_SECRET = （生成一个随机字符串，见下方说明）
   WX_APPID = （你的微信小程序AppID，暂时可以留空）
   WX_SECRET = （你的微信小程序Secret，暂时可以留空）
   ```

   **生成 JWT_SECRET**：
   ```bash
   # 在终端执行
   openssl rand -base64 32
   # 复制输出的字符串作为 JWT_SECRET
   ```

   **数据库相关变量**：暂时不填，等创建数据库后再配置

4. 保存环境变量

## 第四步：创建 MySQL 数据库

### 4.1 添加数据库服务

**手动操作步骤**：

1. 在项目页面，点击 **+ New Service**
2. 选择 **Database** → **MySQL**
3. 等待数据库创建完成（通常需要 1-2 分钟）
4. 创建完成后，点击 MySQL 服务进入详情页

### 4.2 获取数据库连接信息

**手动操作步骤**：

1. 在 MySQL 服务页面，找到 **Connection Info** 或 **Environment Variables** 部分
2. 查看以下变量（Zeabur 会自动生成）：
   - `MYSQL_HOST` 或 `DATABASE_HOST`
   - `MYSQL_PORT` 或 `DATABASE_PORT`（通常是 3306）
   - `MYSQL_USER` 或 `DATABASE_USER`
   - `MYSQL_PASSWORD` 或 `DATABASE_PASSWORD`
   - `MYSQL_DATABASE` 或 `DATABASE_NAME`

3. **复制这些值**（稍后会用到）

### 4.3 连接数据库到后端服务

**手动操作步骤**：

1. 在 MySQL 服务页面，找到 **Connected Services** 或 **Link Service** 选项
2. 选择你的后端服务（travel-expense-split）
3. Zeabur 会自动在后端服务中添加数据库连接的环境变量

**或者手动添加环境变量**：

1. 回到后端服务设置页面
2. 在 **Environment Variables** 中添加：

   ```
   DB_HOST = （从 MySQL 服务复制的 MYSQL_HOST 值）
   DB_PORT = （从 MySQL 服务复制的 MYSQL_PORT 值，通常是 3306）
   DB_USER = （从 MySQL 服务复制的 MYSQL_USER 值）
   DB_PASSWORD = （从 MySQL 服务复制的 MYSQL_PASSWORD 值）
   DB_NAME = （从 MySQL 服务复制的 MYSQL_DATABASE 值）
   ```

3. 保存环境变量

### 4.4 初始化数据库表结构

**重要**：应用会在首次启动时自动创建表结构（已配置自动初始化）。

如果自动初始化失败，可以手动执行：

**方法1：使用 Zeabur 数据库控制台**

1. 在 MySQL 服务页面，找到 **Database Console** 或 **phpMyAdmin** 链接
2. 打开数据库控制台
3. 复制 `database/schema.sql` 文件的内容
4. 在控制台的 SQL 执行区域粘贴并执行

**方法2：使用本地 MySQL 客户端**

```bash
# 使用从 Zeabur 获取的连接信息
mysql -h <DB_HOST> -P <DB_PORT> -u <DB_USER> -p<DB_PASSWORD> <DB_NAME> < database/schema.sql
```

## 第五步：获取服务域名

### 5.1 查看分配的域名

**手动操作步骤**：

1. 在后端服务页面，找到 **Domains** 或 **URL** 部分
2. Zeabur 会自动分配一个域名，格式类似：
   ```
   https://travel-expense-split-xxxxx.zeabur.app
   ```
3. **复制这个域名**（稍后需要配置到小程序）

### 5.2 测试服务

**手动操作步骤**：

1. 在浏览器中访问：`https://你的域名/health`
2. 应该看到：
   ```json
   {"status":"ok","timestamp":"..."}
   ```
3. 如果看到这个响应，说明服务部署成功！

## 第六步：更新小程序配置

### 6.1 修改小程序后端地址

**手动操作步骤**：

1. 打开项目中的 `miniprogram/app.js` 文件
2. 找到 `globalData` 中的 `baseUrl`
3. 修改为：
   ```javascript
   globalData: {
     baseUrl: 'https://你的Zeabur域名/api'
     // 例如：baseUrl: 'https://travel-expense-split-xxxxx.zeabur.app/api'
   }
   ```
4. 保存文件

### 6.2 配置微信小程序服务器域名

**手动操作步骤**：

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入你的小程序管理后台
3. 点击左侧菜单 **开发** → **开发管理** → **开发设置**
4. 找到 **服务器域名** 部分
5. 点击 **修改** 按钮
6. 在 **request合法域名** 中添加：
   ```
   https://你的Zeabur域名
   ```
   例如：`https://travel-expense-split-xxxxx.zeabur.app`
7. 在 **uploadFile合法域名** 中也添加相同域名
8. 点击 **保存**
9. **注意**：保存后可能需要等待几分钟生效

## 第七步：测试完整功能

### 7.1 测试后端 API

在浏览器或使用 curl 测试：

```bash
# 测试健康检查
curl https://你的域名/health

# 测试用户登录接口
curl https://你的域名/api/user/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"openid":"test","nickname":"测试用户"}'
```

### 7.2 在小程序中测试

**手动操作步骤**：

1. 打开微信开发者工具
2. 重新编译小程序
3. 测试以下功能：
   - 创建旅行团
   - 添加账单
   - 查看结算
   - 查看账单列表
4. 检查控制台是否有错误

## ✅ 部署完成检查清单

- [ ] 代码已推送到 GitHub
- [ ] Zeabur 项目已创建
- [ ] 后端服务已部署
- [ ] 环境变量已配置
- [ ] MySQL 数据库已创建
- [ ] 数据库已连接到后端服务
- [ ] 数据库表结构已初始化
- [ ] 服务域名已获取
- [ ] 健康检查接口正常
- [ ] 小程序 baseUrl 已更新
- [ ] 微信小程序服务器域名已配置
- [ ] 功能测试通过

## 🆘 遇到问题？

### 问题：部署失败

1. 检查 Zeabur 服务页面的 **Logs** 标签
2. 查看错误信息
3. 常见问题：
   - Root Directory 未设置为 `server`
   - 环境变量配置错误
   - 数据库连接失败

### 问题：数据库连接失败

1. 检查环境变量是否正确
2. 确认数据库服务已启动
3. 检查数据库表结构是否已初始化

### 问题：小程序无法连接

1. 检查 baseUrl 是否正确
2. 检查微信小程序服务器域名是否配置
3. 检查 Zeabur 服务是否正常运行

## 📝 后续更新

当你修改代码后：

```bash
# 1. 提交更改
git add .
git commit -m "Update: 描述你的更改"
git push

# 2. Zeabur 会自动检测并重新部署
# 3. 等待部署完成（通常 1-2 分钟）
```

---

**完成！** 🎉 你的应用现在应该已经成功部署到 Zeabur 了！


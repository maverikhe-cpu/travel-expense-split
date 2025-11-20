# 后端服务

## 安装依赖

```bash
npm install
```

## 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

## 初始化数据库

执行 `database/schema.sql` 创建数据库表结构。

## 启动服务

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

服务默认运行在 `http://localhost:3000`

## API 接口

### 用户相关
- `POST /api/user/login` - 用户登录/注册

### 旅行团相关
- `POST /api/travel/create` - 创建旅行团
- `POST /api/travel/join` - 加入旅行团
- `GET /api/travel/:travelId` - 获取旅行团详情
- `GET /api/travel/user/:userId` - 获取用户的旅行团列表

### 账单相关
- `POST /api/bill/create` - 创建账单
- `GET /api/bill/travel/:travelId` - 获取旅行团账单列表
- `GET /api/bill/:billId` - 获取账单详情
- `PUT /api/bill/:billId` - 更新账单
- `DELETE /api/bill/:billId` - 删除账单

### 结算相关
- `GET /api/settlement/dashboard/:travelId/:userId` - 获取债务看板
- `GET /api/settlement/optimize/:travelId` - 获取最优结算方案
- `POST /api/settlement/repay` - 标记还款
- `POST /api/settlement/confirm` - 确认收款


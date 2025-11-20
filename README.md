# 旅行费用分摊小程序

基于微信小程序的旅行费用分摊应用，支持多人AA制记账、智能结算、实时同步。

## 项目结构

```
travel_expense_split/
├── miniprogram/          # 小程序前端
│   ├── pages/           # 页面
│   ├── components/      # 组件
│   ├── utils/           # 工具函数
│   └── app.js           # 小程序入口
├── server/              # 后端服务
│   ├── routes/          # 路由
│   ├── models/          # 数据模型
│   ├── services/        # 业务逻辑
│   └── app.js           # 服务入口
└── database/            # 数据库脚本
```

## 技术栈

- **前端**: 微信小程序原生框架
- **后端**: Node.js + Express
- **数据库**: MySQL
- **缓存**: Redis (可选)

## 快速开始

### 🚀 5分钟快速测试

查看 [QUICK_START.md](./QUICK_START.md) 了解最快上手方法。

### 后端启动

```bash
cd server
npm install
# 配置 .env 文件（参考 .env.example）
# 创建数据库并执行 database/schema.sql
npm start
```

### 小程序配置

1. 在微信开发者工具中导入 `miniprogram` 目录
2. 配置 `app.js` 中的 `baseUrl` 为后端服务地址
3. 配置小程序 AppID
4. 勾选"不校验合法域名"（本地开发）

## 📚 文档

- **[快速开始](./QUICK_START.md)** - 5分钟本地测试指南
- **[测试指南](./TESTING.md)** - 功能测试、性能测试、自动化测试
- **[部署指南](./DEPLOY.md)** - 生产环境完整部署步骤
- **[安装指南](./INSTALL.md)** - 详细安装说明
- **[Zeabur 部署](./ZEABUR_DEPLOY.md)** - 通过 GitHub 部署到 Zeabur 平台
- **[Zeabur 快速参考](./ZEABUR_QUICK_REFERENCE.md)** - Zeabur 部署快速参考
- **[Zeabur 详细步骤](./DEPLOY_STEPS.md)** - 逐步操作指南

## 功能特性

- ✅ 创建旅行团，微信邀请成员
- ✅ 快速记账，支持多种分摊方式
- ✅ 智能结算算法，最少转账笔数
- ✅ 实时债务看板
- ✅ 账单明细和筛选
- ✅ 数据导出

## 开发计划

- [x] MVP阶段：基础功能
- [ ] V1.0：完整P0功能
- [ ] V1.5：外币支持、语音记账
- [ ] V2.0：离线能力、旅行基金


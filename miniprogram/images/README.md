# TabBar 图标说明

## 图标要求

小程序 tabBar 图标需要以下文件：

- `home.png` / `home-active.png` - 首页图标（未选中/选中）
- `bill.png` / `bill-active.png` - 账单图标（未选中/选中）
- `settlement.png` / `settlement-active.png` - 结算图标（未选中/选中）
- `profile.png` / `profile-active.png` - 我的图标（未选中/选中）

## 图标规格

- **尺寸**：81px × 81px（推荐）
- **格式**：PNG（支持透明背景）
- **颜色**：
  - 未选中：灰色（#7A7E83）
  - 选中：蓝色（#4A90E2）

## 获取图标

### 方式1：使用图标库

推荐使用以下免费图标库：
- [IconFont](https://www.iconfont.cn/) - 阿里巴巴图标库
- [Iconfinder](https://www.iconfinder.com/) - 搜索 "home", "bill", "settlement", "profile"
- [Flaticon](https://www.flaticon.com/) - 免费图标

### 方式2：使用小程序官方图标

微信小程序官方提供了一些基础图标，可以在微信开发者工具中查看。

### 方式3：自己设计

使用设计工具（如 Figma、Sketch）创建 81×81px 的图标。

## 添加图标后

1. 将图标文件放入 `miniprogram/images/` 目录
2. 在 `app.json` 中恢复 tabBar 配置：

```json
"tabBar": {
  "color": "#7A7E83",
  "selectedColor": "#4A90E2",
  "borderStyle": "black",
  "backgroundColor": "#ffffff",
  "list": [
    {
      "pagePath": "pages/index/index",
      "iconPath": "images/home.png",
      "selectedIconPath": "images/home-active.png",
      "text": "首页"
    },
    {
      "pagePath": "pages/bill/list/list",
      "iconPath": "images/bill.png",
      "selectedIconPath": "images/bill-active.png",
      "text": "账单"
    },
    {
      "pagePath": "pages/settlement/settlement",
      "iconPath": "images/settlement.png",
      "selectedIconPath": "images/settlement-active.png",
      "text": "结算"
    },
    {
      "pagePath": "pages/profile/profile",
      "iconPath": "images/profile.png",
      "selectedIconPath": "images/profile-active.png",
      "text": "我的"
    }
  ]
}
```

3. 重新编译小程序

## 临时方案（无图标）

如果暂时没有图标，可以：
1. 暂时移除 tabBar 配置（当前状态）
2. 使用页面导航按钮代替
3. 或者使用纯文字的 tabBar（不推荐）

## 快速测试

即使没有图标，小程序也可以正常运行，只是没有底部导航栏。你可以通过页面路径直接访问各个页面。


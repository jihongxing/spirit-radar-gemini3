# 📱 Spirit Radar 前端文档中心

欢迎来到Spirit Radar前端开发文档中心！这里包含了开发Spirit Radar移动端和Web端所需的全部文档。

---

## 📚 文档导航

### 1. 功能需求文档

📄 **[FRONTEND_REQUIREMENTS.md](./FRONTEND_REQUIREMENTS.md)**
- 项目概述与定位
- 完整技术栈方案
- 5大功能模块详解
- 页面结构与路由
- API对接说明
- 性能要求指标

**适合人群**: 产品经理、项目经理、前端开发

---

### 2. UI/UX设计规范

🎨 **[FRONTEND_UI_UX_DESIGN.md](./FRONTEND_UI_UX_DESIGN.md)**
- 设计理念与原则
- 完整的视觉风格指南
- 色彩/字体/图标系统
- 设计系统规范
- 组件样式规范
- 页面设计稿
- 交互设计说明
- 动效设计规范

**适合人群**: UI设计师、UX设计师、前端开发

---

### 3. 组件库文档

🧩 **[FRONTEND_COMPONENT_LIBRARY.md](./FRONTEND_COMPONENT_LIBRARY.md)**
- 基础组件（Button、Input、Avatar等）
- 数据展示组件（Card、List、Image等）
- 反馈组件（Toast、Modal、Loading等）
- 业务组件（RadarMap、FeedCard、ChatBubble等）
- 完整的组件API文档
- 使用示例代码

**适合人群**: 前端开发、组件开发者

---

### 4. 开发指南

🚀 **[FRONTEND_DEVELOPMENT_GUIDE.md](./FRONTEND_DEVELOPMENT_GUIDE.md)**
- 快速开始教程
- 5周开发路线图
- 项目结构说明
- 代码规范标准
- 性能优化技巧
- 常见问题解答

**适合人群**: 前端开发、技术负责人

---

### 5. 原始设计方案

🎯 **[03-功能模块与UIUX设计.md](./03-功能模块与UIUX设计.md)**
- 信息架构图
- 核心功能模块
- 赛博精神设计风格
- 关键页面设计

**适合人群**: 所有团队成员

---

## 🎯 快速导航

### 我是产品经理
1. 先看 [`FRONTEND_REQUIREMENTS.md`](./FRONTEND_REQUIREMENTS.md) 了解功能需求
2. 再看 [`03-功能模块与UIUX设计.md`](./03-功能模块与UIUX设计.md) 了解产品设计

### 我是UI设计师
1. 先看 [`03-功能模块与UIUX设计.md`](./03-功能模块与UIUX设计.md) 了解设计理念
2. 再看 [`FRONTEND_UI_UX_DESIGN.md`](./FRONTEND_UI_UX_DESIGN.md) 了解详细规范
3. 参考 [`FRONTEND_COMPONENT_LIBRARY.md`](./FRONTEND_COMPONENT_LIBRARY.md) 设计组件

### 我是前端开发
1. 先看 [`FRONTEND_DEVELOPMENT_GUIDE.md`](./FRONTEND_DEVELOPMENT_GUIDE.md) 快速开始
2. 参考 [`FRONTEND_REQUIREMENTS.md`](./FRONTEND_REQUIREMENTS.md) 了解功能
3. 参考 [`FRONTEND_UI_UX_DESIGN.md`](./FRONTEND_UI_UX_DESIGN.md) 实现样式
4. 使用 [`FRONTEND_COMPONENT_LIBRARY.md`](./FRONTEND_COMPONENT_LIBRARY.md) 开发组件

### 我是后端开发
1. 看 [`FRONTEND_REQUIREMENTS.md`](./FRONTEND_REQUIREMENTS.md) 的"API对接"部分
2. 参考 [`API_DOCUMENTATION_GUIDE.md`](./API_DOCUMENTATION_GUIDE.md)
3. 参考 [`API_ERROR_CODES.md`](./API_ERROR_CODES.md)

---

## 📋 功能清单

### 核心功能模块

| 模块 | 功能 | 文档 |
|------|------|------|
| **用户认证** | 登录、注册、找回密码、第三方登录 | [需求文档](./FRONTEND_REQUIREMENTS.md#1-用户认证模块) |
| **精神雷达** | LBS定位、附近用户、雷达扫描、用户筛选 | [需求文档](./FRONTEND_REQUIREMENTS.md#2-精神雷达模块首页) |
| **信号塔** | 动态列表、发布动态、点赞评论、图片视频 | [需求文档](./FRONTEND_REQUIREMENTS.md#3-信号塔模块动态广场) |
| **加密频道** | 即时通讯、会话列表、多媒体消息、虚拟礼物 | [需求文档](./FRONTEND_REQUIREMENTS.md#4-加密频道模块消息) |
| **指挥舱** | 个人资料、我的动态、数据可视化、设置 | [需求文档](./FRONTEND_REQUIREMENTS.md#5-指挥舱模块个人中心) |

### 组件清单

| 类型 | 组件 | 文档 |
|------|------|------|
| **基础组件** | Button、Input、Avatar、Badge、Tag | [组件库](./FRONTEND_COMPONENT_LIBRARY.md) |
| **数据展示** | Card、List、Image、Video | [组件库](./FRONTEND_COMPONENT_LIBRARY.md) |
| **反馈组件** | Toast、Modal、Loading、Empty | [组件库](./FRONTEND_COMPONENT_LIBRARY.md) |
| **业务组件** | RadarMap、FeedCard、ChatBubble、GiftEffect | [组件库](./FRONTEND_COMPONENT_LIBRARY.md) |

---

## 🛠️ 技术栈

### 移动端（推荐）

```
核心: React Native + TypeScript
导航: React Navigation
状态: Redux Toolkit
地图: react-native-maps (高德)
通讯: Socket.IO
动画: React Native Reanimated
```

### Web端

```
核心: React + TypeScript + Vite
路由: React Router
状态: Redux Toolkit
UI库: Ant Design / Material-UI
地图: 高德地图 Web API
通讯: Socket.IO
动画: Framer Motion
```

---

## 📐 设计规范

### 色彩体系

| 颜色 | 值 | 用途 |
|------|-------|------|
| **主色** | `#7B2CBF` | 核心按钮、高亮 |
| **辅色** | `#00F5D4` | 数据、科技元素 |
| **警示色** | `#FF0054` | 提醒、倒计时 |
| **背景色** | `#10002B` | 深邃黑紫 |

### 字体系统

| 用途 | 字体 | 字号 |
|------|------|------|
| **标题** | Orbitron | 32px |
| **正文** | Noto Sans SC | 16px |
| **代码** | JetBrains Mono | 14px |
| **数字** | Orbitron | - |

### 间距系统

```
8px网格系统
xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px
```

---

## 🚀 开发路线

### Week 1: 基础搭建
- 项目初始化、配置
- 认证模块
- 基础组件库

### Week 2: 核心功能
- 雷达地图
- 动态广场
- 发布功能

### Week 3: 即时通讯
- 聊天功能
- 虚拟礼物
- 消息列表

### Week 4: 个人中心
- 用户主页
- 数据可视化
- 设置页面

### Week 5: 优化上线
- 性能优化
- 测试
- 打包上线

**详细路线**: [开发指南](./FRONTEND_DEVELOPMENT_GUIDE.md#开发路线图)

---

## 📊 性能指标

| 指标 | 目标值 |
|------|--------|
| 首屏加载 | < 2s |
| 页面切换 | < 300ms |
| 图片加载 | < 1s |
| API响应 | < 500ms |
| 内存占用(iOS) | < 150MB |
| 内存占用(Android) | < 200MB |

**详细要求**: [性能要求](./FRONTEND_REQUIREMENTS.md#性能要求)

---

## 🔗 相关文档

### 后端文档
- [API文档指南](./API_DOCUMENTATION_GUIDE.md)
- [API错误码](./API_ERROR_CODES.md)
- [后端接口](http://localhost:3000/api/docs)

### 产品文档
- [产品需求文档](./01-产品需求文档PRD.md)
- [App策划方案](./02-App策划方案.md)
- [项目路线图](./PROJECT_ROADMAP_10M.md)

### 技术文档
- [技术栈推荐](./TECH_STACK_RECOMMENDATION.md)
- [Week 3完成总结](./WEEK3_FINAL_SUMMARY.md)

---

## 📞 联系我们

**开发团队**: Spirit Radar前端团队  
**文档维护**: 前端负责人  
**更新时间**: 2025年11月25日  

**问题反馈**:
- GitHub Issues: https://github.com/spirit-radar/issues
- 邮箱: frontend@spirit-radar.com
- 微信群: 加入Spirit Radar开发群

---

## 📝 更新日志

### v1.0.0 (2025-11-25)
- ✅ 创建完整的前端功能需求文档
- ✅ 创建详细的UI/UX设计规范
- ✅ 创建完整的组件库文档
- ✅ 创建前端开发指南
- ✅ 创建文档索引

---

## ⭐ 快速链接

| 文档 | 简介 | 链接 |
|------|------|------|
| 📱 **功能需求** | 完整的功能模块说明 | [查看](./FRONTEND_REQUIREMENTS.md) |
| 🎨 **设计规范** | UI/UX设计详细指南 | [查看](./FRONTEND_UI_UX_DESIGN.md) |
| 🧩 **组件库** | 所有组件使用文档 | [查看](./FRONTEND_COMPONENT_LIBRARY.md) |
| 🚀 **开发指南** | 从零到一开发教程 | [查看](./FRONTEND_DEVELOPMENT_GUIDE.md) |
| 📋 **API文档** | 后端接口对接说明 | [查看](./API_DOCUMENTATION_GUIDE.md) |
| ❌ **错误码** | 完整的错误码列表 | [查看](./API_ERROR_CODES.md) |

---

**🎉 开始构建你的Spirit Radar应用吧！**

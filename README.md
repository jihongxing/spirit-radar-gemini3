# 《精神雷达》Spirit Radar

**定位**: 基于 LBS + 精神画像的赛博社交 App

---

## 项目结构 (Monorepo)

```
spirit-radar-gemini3/
├── apps/
│   ├── backend/          # NestJS 后端服务
│   └── mobile/           # React Native (Expo) 移动端
├── packages/             # 共享代码库
├── docs/                 # 产品文档
│   ├── 01-产品需求文档PRD.md
│   ├── 02-App策划方案.md (V2.3)
│   ├── 03-功能模块与UIUX设计.md
│   └── TECH_STACK_RECOMMENDATION.md
├── docker-compose.yml    # 基础设施配置
└── turbo.json            # TurboRepo 配置
```

---

## 技术栈

| 模块 | 技术 |
| :--- | :--- |
| **移动端** | React Native + Expo (iOS/Android 单代码库) |
| **后端** | NestJS + Prisma + PostgreSQL |
| **IM 系统** | OpenIM (Go 语言开源 IM) |
| **存储** | MinIO (S3 兼容对象存储) |
| **缓存** | Redis |
| **消息队列** | Kafka |
| **服务发现** | Etcd |

---

## 快速启动

### 1. 启动基础设施
```bash
docker-compose up -d
```

**服务端口映射**:
- MongoDB: `27017`
- Redis: `6379`
- MinIO: `9000` (API), `9001` (Console)
- OpenIM Server: `10001` (API), `10002` (RPC)
- OpenIM Chat: `10008`
- Kafka: `9092`
- Etcd: `12379`, `12380` (已调整避免端口冲突)

### 2. 启动后端开发服务
```bash
cd apps/backend
npm install
npm run start:dev
```

### 3. 启动移动端开发服务
```bash
cd apps/mobile
npm install
npx expo start
```

---

## 文档索引

1.  **[产品策划方案 V2.3](./docs/02-App策划方案.md)**: 包含深度用户画像、匹配算法、养成体系、风控体系
2.  **[功能模块与 UI/UX](./docs/03-功能模块与UIUX设计.md)**: 信息架构、交互设计、视觉规范
3.  **[技术栈推荐](./docs/TECH_STACK_RECOMMENDATION.md)**: OpenIM 与 MinIO 集成方案

---

## 下一步

- [ ] 配置后端连接到 OpenIM 和 MinIO
- [ ] 实现用户认证模块
- [ ] 开发移动端 UI 基础组件库
- [ ] 实现精神雷达核心功能

---

**Slogan**: *"寻找你的精神半径 / Scan Your Spirit Radius"*

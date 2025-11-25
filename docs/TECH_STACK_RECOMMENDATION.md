# 技术栈推荐方案 (Technology Stack Recommendation)

## 核心推荐总结

针对您提出的 **聊天系统** 和 **动态存储** 需求，结合“精神雷达”的业务特性（高频互动、大文件视频、私密性），我们强烈推荐以下两款顶级开源方案：

| 模块 | 推荐方案 | 核心理由 | 精神雷达适配点 |
| :--- | :--- | :--- | :--- |
| **聊天系统 (IM)** | **OpenIM** | 开源界最强 Go 语言 IM，性能极致，功能全。 | 支持**自定义消息类型**（完美适配“精神共鸣”礼物特效、打赏消息）；支持**阅后即焚**（适配风控需求）。 |
| **文件存储 (OSS)** | **MinIO** | 兼容 AWS S3 协议，私有化部署成本低。 | 完美处理**短视频/高清图**的大文件存储；支持**预签名 URL**（适配“互关可见/付费可见”的权限控制）。 |

---

## 1. 聊天系统：OpenIM (Open Source Instant Messaging)

### 1.1 为什么选择 OpenIM？
*   **数据完全掌控**：私有化部署，用户聊天记录、关系链完全掌握在自己手中，无第三方封禁风险。
*   **多端 SDK 统一**：提供 React Native (App)、Web (WASM)、PC 统一的 SDK，一套代码跑全端。
*   **高性能 Go 内核**：后端使用 Go 语言微服务架构，单机支持十万级并发，轻松应对“全服广播”等高并发场景。
*   **免费开源**：核心功能全部开源（Apache-2.0），无商业授权费用。

### 1.2 精神雷达集成方案
*   **自定义消息 (CustomMessage)**：
    *   **礼物消息**：当用户赠送“精神共鸣”时，后端发送一条 CustomMessage，客户端解析后不显示文本，而是直接全屏播放特效。
    *   **打招呼限制**：利用 OpenIM 的 `Hooks` 机制，在发送消息前校验用户是否达到每日打招呼上限（非 VIP 拦截）。
*   **群组功能**：
    *   **同城频道**：利用 OpenIM 的超级大群功能，建立基于 CityID 的同城聊天室。

---

## 2. 存储系统：MinIO (High Performance Object Storage)

### 2.1 为什么选择 MinIO？
*   **S3 兼容**：完全兼容 AWS S3 API。未来如果想迁移到阿里云 OSS 或 AWS S3，代码零修改。
*   **高性能**：号称世界上最快的对象存储，非常适合处理短视频、直播流数据。
*   **成本极低**：直接部署在自己的服务器硬盘上，无需支付昂贵的云存储流量费（初期节省大量成本）。

### 2.2 精神雷达集成方案
*   **权限控制 (Presigned URL)**：
    *   **场景**：用户发布的“粉丝可见”或“付费解锁”照片。
    *   **实现**：图片文件设为 `Private` 桶。前端请求图片时，后端验证用户权限（是否会员/是否互关），验证通过后生成一个**带签名的临时 URL**（有效期 5 分钟）给前端展示。
    *   **优势**：彻底防止直接复制链接盗图，保护“精神游侠”的核心资产。
*   **视频处理**：
    *   配合 `FFmpeg` 服务，上传 MinIO 后自动触发转码（生成不同分辨率）和截取封面图。

---

## 3. 整体架构图

```mermaid
graph TD
    Client[客户端 App/Web]
    
    subgraph "业务层 (Node.js/NestJS)"
        API[业务 API]
        Auth[认证服务]
        Pay[支付服务]
    end
    
    subgraph "IM 层 (OpenIM)"
        IM_SDK[OpenIM SDK]
        IM_Server[OpenIM Server]
        IM_DB[(MongoDB)]
    end
    
    subgraph "存储层 (MinIO)"
        OSS[MinIO Server]
        Disk[(SSD/HDD)]
    end
    
    Client -- 1. 登录/业务请求 --> API
    Client -- 2. 聊天互动 --> IM_SDK
    IM_SDK -- WebSocket --> IM_Server
    IM_Server -- 存储 --> IM_DB
    
    Client -- 3. 上传/下载图片 --> OSS
    OSS -- 存储 --> Disk
    
    API -- 4. 权限校验/回调 --> IM_Server
    API -- 5. 签名授权 --> OSS
```

## 4. 部署建议
*   **初期 (MVP)**：一台 4核 8G 云服务器。使用 `Docker Compose` 部署 OpenIM + MinIO + 业务服务。
*   **中期 (1万日活)**：数据库独立。MongoDB 和 Redis 独立部署，MinIO 挂载大容量云硬盘。
*   **后期 (百万日活)**：Kubernetes 集群部署，OpenIM 微服务扩容。

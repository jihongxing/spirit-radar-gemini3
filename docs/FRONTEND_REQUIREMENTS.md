# 📱 Spirit Radar 前端功能需求文档

## 📋 目录

1. [项目概述](#项目概述)
2. [技术栈](#技术栈)
3. [功能模块](#功能模块)
4. [页面结构](#页面结构)
5. [核心功能](#核心功能)
6. [API对接](#api对接)
7. [性能要求](#性能要求)

---

## 项目概述

**项目名称**: Spirit Radar（精神雷达）  
**项目定位**: 基于LBS的千万级社交应用  
**目标平台**: iOS + Android + Web  
**技术方案**: React Native / Flutter（移动端） + React（Web端）

### 核心特性

- 🎯 **LBS定位** - 实时位置服务，发现附近用户
- 💬 **即时通讯** - 实时聊天、语音、视频
- 📍 **动态广场** - 基于地理位置的内容流
- 👥 **社交关系** - 关注、粉丝、好友系统
- 🎁 **虚拟礼物** - 礼物打赏、特效动画
- 📊 **数据可视化** - 雷达图、仪表盘、统计

---

## 技术栈

### 移动端（推荐方案1: React Native）

```json
{
  "框架": "React Native 0.72+",
  "状态管理": "Redux Toolkit + RTK Query",
  "导航": "React Navigation 6+",
  "UI组件": "React Native Paper / NativeBase",
  "地图": "react-native-maps (高德/百度地图)",
  "即时通讯": "Socket.IO Client",
  "动画": "React Native Reanimated 3",
  "存储": "AsyncStorage / MMKV",
  "网络": "Axios + RTK Query",
  "推送": "react-native-push-notification"
}
```

### 移动端（备选方案2: Flutter）

```yaml
框架: Flutter 3.10+
状态管理: Riverpod / Bloc
导航: Go Router
UI组件: Material Design 3
地图: amap_flutter_map / baidu_map_flutter
即时通讯: socket_io_client
动画: Flutter Animations
存储: Hive / shared_preferences
网络: Dio + Retrofit
推送: flutter_local_notifications
```

### Web端

```json
{
  "框架": "React 18 + TypeScript",
  "构建工具": "Vite",
  "状态管理": "Redux Toolkit",
  "UI组件": "Ant Design / Material-UI",
  "地图": "高德地图 Web API",
  "即时通讯": "Socket.IO",
  "动画": "Framer Motion",
  "路由": "React Router 6",
  "网络": "Axios"
}
```

---

## 功能模块

### 1. 用户认证模块

#### 功能列表
- ✅ 手机号注册/登录
- ✅ 邮箱注册/登录
- ✅ 第三方登录（微信、QQ、微博）
- ✅ 验证码验证
- ✅ 密码找回
- ✅ 首次登录引导

#### 页面
- **登录页** (`/auth/login`)
- **注册页** (`/auth/register`)
- **忘记密码页** (`/auth/forgot-password`)
- **引导页** (`/onboarding`)

#### 交互流程
```
启动App → 检查登录状态
  ├─ 已登录 → 进入首页
  └─ 未登录 → 显示登录页
       ├─ 手机号登录 → 输入手机号 → 发送验证码 → 验证 → 登录成功
       ├─ 邮箱登录 → 输入邮箱+密码 → 登录成功
       └─ 第三方登录 → 授权 → 绑定手机号 → 登录成功
```

### 2. 精神雷达模块（首页）

#### 功能列表
- ✅ 实时地图显示
- ✅ 附近用户定位
- ✅ 雷达扫描动画
- ✅ 用户筛选（距离、年龄、性别）
- ✅ 快速打招呼
- ✅ 用户详情预览

#### 核心组件
```typescript
// 雷达地图组件
<RadarMap
  center={currentLocation}
  nearbyUsers={users}
  onUserClick={handleUserClick}
  scanAnimation={true}
  filterOptions={filters}
/>

// 用户卡片
<UserCard
  user={userInfo}
  distance={distance}
  matchScore={score}
  onGreet={handleGreet}
  onViewProfile={handleViewProfile}
/>

// 筛选器
<FilterPanel
  onFilterChange={handleFilterChange}
  filters={['distance', 'age', 'gender', 'online']}
/>
```

### 3. 信号塔模块（动态广场）

#### 功能列表
- ✅ 动态列表（瀑布流）
- ✅ 发布动态（图文/视频）
- ✅ 点赞/评论/转发
- ✅ 动态详情
- ✅ 图片/视频预览
- ✅ @提及用户
- ✅ 话题标签

#### 核心组件
```typescript
// 动态列表
<FeedList
  feeds={feedData}
  onRefresh={handleRefresh}
  onLoadMore={handleLoadMore}
  renderItem={renderFeedCard}
/>

// 动态卡片
<FeedCard
  feed={feedData}
  onLike={handleLike}
  onComment={handleComment}
  onShare={handleShare}
  onUserClick={handleUserClick}
/>

// 发布动态
<PublishFeed
  onPublish={handlePublish}
  maxImages={9}
  maxVideoSize={100} // MB
  allowedTypes={['image', 'video', 'location']}
/>
```

### 4. 加密频道模块（消息）

#### 功能列表
- ✅ 会话列表
- ✅ 实时聊天
- ✅ 文本/图片/语音/视频消息
- ✅ 表情包
- ✅ 虚拟礼物
- ✅ 消息撤回
- ✅ 消息已读状态
- ✅ 输入状态提示
- ✅ 消息通知

#### 核心组件
```typescript
// 会话列表
<ConversationList
  conversations={conversations}
  onConversationClick={handleConversationClick}
  onDelete={handleDelete}
  unreadBadge={true}
/>

// 聊天室
<ChatRoom
  conversationId={id}
  messages={messages}
  onSendMessage={handleSendMessage}
  onSendGift={handleSendGift}
  enableVoice={true}
  enableVideo={true}
/>

// 礼物面板
<GiftPanel
  gifts={giftList}
  onGiftSelect={handleGiftSelect}
  userBalance={balance}
/>
```

### 5. 指挥舱模块（个人中心）

#### 功能列表
- ✅ 个人资料
- ✅ 我的动态
- ✅ 关注/粉丝列表
- ✅ 访客记录
- ✅ 收藏夹
- ✅ 钱包/余额
- ✅ 设置
- ✅ 精神画像报告

#### 核心组件
```typescript
// 个人主页
<ProfilePage
  user={currentUser}
  stats={userStats}
  onEditProfile={handleEdit}
  onViewFollowers={handleViewFollowers}
/>

// 数据仪表盘
<Dashboard
  data={userData}
  charts={['radar', 'bar', 'line']}
  metrics={['活跃度', '影响力', '互动率']}
/>

// 钱包
<Wallet
  balance={balance}
  transactions={transactions}
  onRecharge={handleRecharge}
  onWithdraw={handleWithdraw}
/>
```

---

## 页面结构

### 页面路由表

| 路由 | 页面名称 | 说明 | 认证要求 |
|------|---------|------|---------|
| `/` | 首页（雷达） | 主页面 | ✅ |
| `/auth/login` | 登录 | 用户登录 | ❌ |
| `/auth/register` | 注册 | 用户注册 | ❌ |
| `/feed` | 动态广场 | 内容流 | ✅ |
| `/feed/:id` | 动态详情 | 单条动态 | ❌ |
| `/chat` | 消息列表 | 会话列表 | ✅ |
| `/chat/:id` | 聊天室 | 一对一聊天 | ✅ |
| `/profile/me` | 我的主页 | 个人中心 | ✅ |
| `/profile/:userId` | 用户主页 | 他人主页 | ❌ |
| `/settings` | 设置 | 系统设置 | ✅ |
| `/wallet` | 钱包 | 资产管理 | ✅ |
| `/followers` | 粉丝列表 | 我的粉丝 | ✅ |
| `/following` | 关注列表 | 我的关注 | ✅ |
| `/search` | 搜索 | 全局搜索 | ❌ |

### 导航结构

```typescript
// 底部导航（悬浮Dock）
const BottomTabs = [
  { icon: 'radar', label: '雷达', route: '/' },
  { icon: 'signal', label: '广场', route: '/feed' },
  { icon: 'chat', label: '消息', route: '/chat', badge: unreadCount },
  { icon: 'profile', label: '我的', route: '/profile/me' },
];

// 顶部导航栏
<NavigationBar
  title={pageTitle}
  leftButton={<BackButton />}
  rightButton={<MenuButton />}
  transparent={transparentPages.includes(currentRoute)}
/>
```

---

## 核心功能

### 1. 实时定位功能

#### 功能说明
实时获取用户位置，显示附近用户，支持后台定位

#### 技术实现
```typescript
// 位置服务
import Geolocation from '@react-native-community/geolocation';

const LocationService = {
  // 获取当前位置
  getCurrentPosition: async () => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => resolve(position.coords),
        error => reject(error),
        { enableHighAccuracy: true, timeout: 15000 }
      );
    });
  },

  // 监听位置变化
  watchPosition: (callback) => {
    return Geolocation.watchPosition(
      position => callback(position.coords),
      error => console.error(error),
      { enableHighAccuracy: true, distanceFilter: 10 }
    );
  },

  // 计算距离
  calculateDistance: (lat1, lon1, lat2, lon2) => {
    // Haversine公式
    const R = 6371; // 地球半径(km)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }
};
```

#### API对接
```typescript
// 上报位置
POST /api/location/update
{
  "latitude": 39.9042,
  "longitude": 116.4074,
  "accuracy": 10
}

// 获取附近用户
GET /api/users/nearby?latitude=39.9042&longitude=116.4074&radius=5000
Response: {
  "users": [
    {
      "id": "user-123",
      "username": "张三",
      "avatar": "...",
      "distance": 1234,
      "online": true
    }
  ]
}
```

### 2. 即时通讯功能

#### 功能说明
基于WebSocket的实时通讯，支持文本、图片、语音、视频

#### 技术实现
```typescript
// Socket.IO客户端
import io from 'socket.io-client';

class ChatService {
  private socket: Socket;

  connect(token: string) {
    this.socket = io('wss://api.spirit-radar.com', {
      auth: { token },
      transports: ['websocket']
    });

    this.socket.on('connect', () => {
      console.log('Connected to chat server');
    });

    this.socket.on('message', this.handleMessage);
    this.socket.on('typing', this.handleTyping);
  }

  // 发送消息
  sendMessage(conversationId: string, content: any) {
    this.socket.emit('send-message', {
      conversationId,
      content,
      type: 'text',
      timestamp: Date.now()
    });
  }

  // 发送语音
  sendVoice(conversationId: string, audioData: Blob) {
    this.socket.emit('send-voice', {
      conversationId,
      audio: audioData,
      duration: audioDuration
    });
  }

  // 输入状态
  sendTyping(conversationId: string) {
    this.socket.emit('typing', { conversationId });
  }

  // 监听消息
  onMessage(callback: (message: Message) => void) {
    this.socket.on('message', callback);
  }
}
```

### 3. 动态发布功能

#### 功能说明
支持图文、视频、位置发布，图片最多9张，视频最大100MB

#### 技术实现
```typescript
// 图片选择
import ImagePicker from 'react-native-image-crop-picker';

const pickImages = async (maxCount = 9) => {
  const images = await ImagePicker.openPicker({
    multiple: true,
    maxFiles: maxCount,
    mediaType: 'photo',
    cropping: true,
    compressImageQuality: 0.8
  });
  return images;
};

// 视频选择
const pickVideo = async () => {
  const video = await ImagePicker.openPicker({
    mediaType: 'video',
    compressVideoPreset: 'MediumQuality'
  });
  return video;
};

// 发布动态
const publishPost = async (data: {
  content: string;
  images?: string[];
  video?: string;
  location?: Location;
}) => {
  const formData = new FormData();
  formData.append('content', data.content);
  
  // 上传图片
  data.images?.forEach((image, index) => {
    formData.append('images', {
      uri: image,
      type: 'image/jpeg',
      name: `image_${index}.jpg`
    });
  });

  // 上传视频
  if (data.video) {
    formData.append('video', {
      uri: data.video,
      type: 'video/mp4',
      name: 'video.mp4'
    });
  }

  // 位置信息
  if (data.location) {
    formData.append('location', JSON.stringify(data.location));
  }

  return await axios.post('/api/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
```

---

## API对接

### API基础配置

```typescript
// api.config.ts
export const API_CONFIG = {
  BASE_URL: 'https://api.spirit-radar.com',
  WEBSOCKET_URL: 'wss://api.spirit-radar.com',
  TIMEOUT: 15000,
  VERSION: 'v1'
};

// axios实例
import axios from 'axios';

const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
apiClient.interceptors.request.use(
  config => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// 响应拦截器
apiClient.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response?.status === 401) {
      // Token过期，跳转登录
      navigateToLogin();
    }
    return Promise.reject(error);
  }
);
```

### 主要API接口

#### 认证接口
```typescript
// 登录
POST /api/auth/login
Body: { email: string, password: string }
Response: { accessToken, refreshToken, user }

// 注册
POST /api/auth/register
Body: { email, password, username, phone }
Response: { accessToken, user }

// 刷新Token
POST /api/auth/refresh
Body: { refreshToken }
Response: { accessToken }
```

#### 用户接口
```typescript
// 获取用户信息
GET /api/users/:id
Response: { id, username, avatar, bio, ... }

// 更新资料
PATCH /api/users/me
Body: { username, avatar, bio, ... }
Response: { user }

// 关注用户
POST /api/follows
Body: { followingId }
Response: { success: true }
```

#### 动态接口
```typescript
// 获取动态列表
GET /api/posts?page=1&limit=20
Response: { data: [...], meta: { total, page, totalPages } }

// 创建动态
POST /api/posts
Body: FormData(content, images, video, location)
Response: { post }

// 点赞
POST /api/likes
Body: { targetType: 'POST', targetId }
Response: { success: true }
```

---

## 性能要求

### 1. 加载性能

| 指标 | 目标值 | 说明 |
|------|--------|------|
| 首屏加载 | < 2s | 从启动到首页可交互 |
| 页面切换 | < 300ms | 路由切换动画流畅 |
| 图片加载 | < 1s | 列表图片懒加载 |
| API响应 | < 500ms | 接口平均响应时间 |

### 2. 内存占用

- **iOS**: < 150MB（正常使用）
- **Android**: < 200MB（正常使用）
- **内存泄漏**: 0容忍

### 3. 电量消耗

- **后台定位**: 优化策略，降低功耗
- **WebSocket**: 心跳包优化
- **动画**: 使用原生驱动

### 4. 网络优化

```typescript
// 图片压缩
const compressImage = async (uri: string) => {
  return await ImageResizer.createResizedImage(
    uri,
    800,
    800,
    'JPEG',
    80
  );
};

// 请求缓存
import AsyncStorage from '@react-native-async-storage/async-storage';

const cacheRequest = async (key: string, fetcher: () => Promise<any>) => {
  const cached = await AsyncStorage.getItem(key);
  if (cached) {
    return JSON.parse(cached);
  }
  const data = await fetcher();
  await AsyncStorage.setItem(key, JSON.stringify(data));
  return data;
};

// 分页加载
const usePaginatedData = (endpoint: string) => {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadMore = async () => {
    if (!hasMore) return;
    const result = await api.get(`${endpoint}?page=${page}&limit=20`);
    setData([...data, ...result.data]);
    setPage(page + 1);
    setHasMore(page < result.meta.totalPages);
  };

  return { data, loadMore, hasMore };
};
```

---

## 总结

本前端需求文档涵盖了Spirit Radar应用的核心功能、技术实现和性能要求。

**下一步行动**:
1. 确定最终技术栈（React Native vs Flutter）
2. 创建详细的UI/UX设计稿
3. 搭建前端项目脚手架
4. 实现核心功能模块
5. 对接后端API
6. 性能测试和优化

**相关文档**:
- `FRONTEND_UI_UX_DESIGN.md` - UI/UX详细设计
- `FRONTEND_COMPONENT_LIBRARY.md` - 组件库文档
- `FRONTEND_STATE_MANAGEMENT.md` - 状态管理方案

---

**文档版本**: v1.0.0  
**创建时间**: 2025年11月25日  
**维护者**: Spirit Radar前端团队

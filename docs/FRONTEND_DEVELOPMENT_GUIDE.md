# 🚀 Spirit Radar 前端开发指南

## 📋 目录

1. [快速开始](#快速开始)
2. [开发路线图](#开发路线图)
3. [技术选型](#技术选型)
4. [项目结构](#项目结构)
5. [开发规范](#开发规范)
6. [常见问题](#常见问题)

---

## 快速开始

### 环境要求

- **Node.js**: >= 16.x
- **npm**: >= 8.x 或 **yarn**: >= 1.22.x
- **React Native CLI**: 最新版本（移动端）
- **Android Studio**: 最新版本（Android开发）
- **Xcode**: >= 14.0（iOS开发）

### 创建项目

#### React Native项目

```bash
# 使用React Native CLI创建项目
npx react-native init SpiritRadar --template react-native-template-typescript

cd SpiritRadar

# 安装依赖
npm install

# iOS额外步骤
cd ios && pod install && cd ..

# 运行iOS
npx react-native run-ios

# 运行Android
npx react-native run-android
```

#### Web项目

```bash
# 使用Vite创建项目
npm create vite@latest spirit-radar-web -- --template react-ts

cd spirit-radar-web

# 安装依赖
npm install

# 运行开发服务器
npm run dev
```

---

## 开发路线图

### Week 1: 基础搭建

#### Day 1-2: 项目初始化
- ✅ 创建项目
- ✅ 配置ESLint、Prettier
- ✅ 配置TypeScript
- ✅ 配置路由导航
- ✅ 配置状态管理
- ✅ 搭建基础UI组件库

#### Day 3-4: 认证模块
- ✅ 登录页面
- ✅ 注册页面
- ✅ 忘记密码页面
- ✅ JWT Token管理
- ✅ 路由守卫
- ✅ 持久化登录状态

#### Day 5-7: 核心组件
- ✅ Button、Input等基础组件
- ✅ Card、List等数据展示组件
- ✅ Modal、Toast等反馈组件
- ✅ 组件单元测试

### Week 2: 核心功能

#### Day 8-10: 雷达地图
- ✅ 集成地图SDK
- ✅ 实时定位功能
- ✅ 附近用户显示
- ✅ 雷达扫描动画
- ✅ 用户筛选功能

#### Day 11-13: 动态广场
- ✅ 动态列表
- ✅ 瀑布流布局
- ✅ 图片预览
- ✅ 视频播放
- ✅ 点赞、评论、分享

#### Day 14: 发布功能
- ✅ 图片选择和上传
- ✅ 视频录制和上传
- ✅ 位置选择
- ✅ @提及功能
- ✅ 话题标签

### Week 3: 即时通讯

#### Day 15-17: 聊天功能
- ✅ WebSocket连接
- ✅ 消息发送接收
- ✅ 图片、语音、视频消息
- ✅ 表情包
- ✅ 消息已读状态

#### Day 18-19: 虚拟礼物
- ✅ 礼物商店
- ✅ 礼物选择和发送
- ✅ 礼物特效动画
- ✅ 钱包充值

#### Day 20-21: 消息列表
- ✅ 会话列表
- ✅ 未读提示
- ✅ 消息搜索
- ✅ 置顶/删除会话

### Week 4: 个人中心

#### Day 22-24: 用户主页
- ✅ 个人资料展示
- ✅ 我的动态
- ✅ 关注/粉丝列表
- ✅ 访客记录
- ✅ 收藏夹

#### Day 25-27: 数据可视化
- ✅ 精神画像雷达图
- ✅ 活跃度仪表盘
- ✅ 统计图表
- ✅ 成就勋章

#### Day 28: 设置页面
- ✅ 个人信息编辑
- ✅ 隐私设置
- ✅ 通知设置
- ✅ 账号安全

### Week 5: 优化与测试

#### Day 29-30: 性能优化
- ✅ 图片懒加载
- ✅ 列表虚拟化
- ✅ 代码分割
- ✅ 打包优化

#### Day 31-32: 测试
- ✅ 单元测试
- ✅ 集成测试
- ✅ E2E测试
- ✅ 性能测试

#### Day 33-35: 上线准备
- ✅ iOS打包
- ✅ Android打包
- ✅ 应用商店提交
- ✅ 灰度发布

---

## 技术选型

### 移动端技术栈

```json
{
  "name": "spirit-radar-mobile",
  "dependencies": {
    "react": "18.2.0",
    "react-native": "0.72.6",
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/bottom-tabs": "^6.5.11",
    "@react-navigation/stack": "^6.3.20",
    "@reduxjs/toolkit": "^1.9.7",
    "react-redux": "^8.1.3",
    "socket.io-client": "^4.7.2",
    "axios": "^1.6.2",
    "react-native-maps": "^1.8.3",
    "@react-native-async-storage/async-storage": "^1.19.5",
    "react-native-reanimated": "^3.5.4",
    "react-native-gesture-handler": "^2.14.0",
    "react-native-image-crop-picker": "^0.40.1",
    "react-native-video": "^5.2.1",
    "lottie-react-native": "^6.4.1",
    "@react-native-community/geolocation": "^3.1.0"
  }
}
```

### Web端技术栈

```json
{
  "name": "spirit-radar-web",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "@reduxjs/toolkit": "^1.9.7",
    "react-redux": "^8.1.3",
    "socket.io-client": "^4.7.2",
    "axios": "^1.6.2",
    "antd": "^5.11.5",
    "framer-motion": "^10.16.16",
    "@amap/amap-jsapi-loader": "^1.0.1",
    "lottie-web": "^5.12.2",
    "dayjs": "^1.11.10"
  }
}
```

---

## 项目结构

### React Native项目结构

```
SpiritRadar/
├── android/              # Android原生代码
├── ios/                  # iOS原生代码
├── src/
│   ├── api/             # API接口
│   │   ├── auth.api.ts
│   │   ├── user.api.ts
│   │   ├── post.api.ts
│   │   └── chat.api.ts
│   ├── assets/          # 静态资源
│   │   ├── images/
│   │   ├── fonts/
│   │   └── animations/
│   ├── components/      # 组件
│   │   ├── common/     # 通用组件
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   └── Avatar/
│   │   └── business/   # 业务组件
│   │       ├── RadarMap/
│   │       ├── FeedCard/
│   │       └── ChatBubble/
│   ├── hooks/           # 自定义Hooks
│   │   ├── useAuth.ts
│   │   ├── useLocation.ts
│   │   └── useSocket.ts
│   ├── navigation/      # 导航配置
│   │   ├── RootNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── MainNavigator.tsx
│   ├── screens/         # 页面
│   │   ├── Auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── Home/
│   │   │   └── RadarScreen.tsx
│   │   ├── Feed/
│   │   │   ├── FeedListScreen.tsx
│   │   │   └── FeedDetailScreen.tsx
│   │   ├── Chat/
│   │   │   ├── ChatListScreen.tsx
│   │   │   └── ChatRoomScreen.tsx
│   │   └── Profile/
│   │       └── ProfileScreen.tsx
│   ├── services/        # 服务
│   │   ├── auth.service.ts
│   │   ├── location.service.ts
│   │   └── socket.service.ts
│   ├── store/           # Redux状态管理
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── userSlice.ts
│   │   │   └── chatSlice.ts
│   │   └── store.ts
│   ├── styles/          # 样式
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   └── spacing.ts
│   ├── types/           # 类型定义
│   │   ├── user.types.ts
│   │   ├── post.types.ts
│   │   └── chat.types.ts
│   ├── utils/           # 工具函数
│   │   ├── date.util.ts
│   │   ├── format.util.ts
│   │   └── validation.util.ts
│   └── App.tsx          # 入口文件
├── .eslintrc.js         # ESLint配置
├── .prettierrc          # Prettier配置
├── tsconfig.json        # TypeScript配置
└── package.json         # 项目配置
```

---

## 开发规范

### 1. 命名规范

```typescript
// 组件：PascalCase
export const UserCard = () => { ... };

// 函数：camelCase
const handleLogin = () => { ... };

// 常量：UPPER_SNAKE_CASE
const API_BASE_URL = 'https://api.spirit-radar.com';

// 类型/接口：PascalCase
interface UserProfile { ... }
type UserId = string;

// 文件名：
// - 组件：PascalCase (UserCard.tsx)
// - 工具：camelCase (dateUtil.ts)
// - 类型：camelCase.types (user.types.ts)
```

### 2. 代码风格

```typescript
// ✅ 好的做法
const UserCard: React.FC<UserCardProps> = ({ user, onPress }) => {
  const [loading, setLoading] = useState(false);

  const handlePress = useCallback(() => {
    setLoading(true);
    onPress(user.id);
  }, [user.id, onPress]);

  return (
    <TouchableOpacity onPress={handlePress}>
      <Avatar src={user.avatar} />
      <Text>{user.username}</Text>
    </TouchableOpacity>
  );
};

// ❌ 不好的做法
function UserCard(props) {
  return (
    <TouchableOpacity onPress={() => props.onPress(props.user.id)}>
      <Avatar src={props.user.avatar} />
      <Text>{props.user.username}</Text>
    </TouchableOpacity>
  );
}
```

### 3. 性能优化

```typescript
// 使用React.memo避免不必要的重渲染
export const UserCard = React.memo<UserCardProps>(({ user }) => {
  return <View>...</View>;
});

// 使用useMemo缓存计算结果
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]);

// 使用useCallback缓存函数
const handlePress = useCallback(() => {
  doSomething();
}, []);

// 列表优化
<FlatList
  data={items}
  renderItem={renderItem}
  keyExtractor={item => item.id}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  windowSize={5}
  getItemLayout={getItemLayout}  // 固定高度时使用
/>
```

### 4. TypeScript规范

```typescript
// ✅ 明确的类型定义
interface User {
  id: string;
  username: string;
  avatar: string;
  createdAt: Date;
}

interface UserCardProps {
  user: User;
  onPress: (userId: string) => void;
}

// ✅ 使用泛型
const fetchData = async <T>(url: string): Promise<T> => {
  const response = await axios.get<T>(url);
  return response.data;
};

// ❌ 避免使用any
// const data: any = ...  // 不推荐
const data: unknown = ...  // 更好的做法
```

### 5. 错误处理

```typescript
// ✅ 统一的错误处理
const handleLogin = async () => {
  try {
    setLoading(true);
    const result = await authApi.login(credentials);
    dispatch(setUser(result.user));
    navigation.navigate('Home');
  } catch (error) {
    if (error instanceof ApiError) {
      Toast.error(error.message);
    } else {
      Toast.error('登录失败，请重试');
    }
  } finally {
    setLoading(false);
  }
};
```

---

## 常见问题

### 1. 如何集成高德地图？

```typescript
// 安装依赖
npm install react-native-amap3d

// iOS配置 (ios/Podfile)
pod 'AMap3DMap'

// Android配置 (android/app/build.gradle)
implementation 'com.amap.api:3dmap:latest.integration'

// 使用
import { MapView, Marker } from 'react-native-amap3d';

<MapView
  center={{ latitude: 39.9042, longitude: 116.4074 }}
  zoomLevel={15}
>
  <Marker
    coordinate={{ latitude: 39.9042, longitude: 116.4074 }}
    title="我的位置"
  />
</MapView>
```

### 2. 如何实现WebSocket连接？

```typescript
import io from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    this.socket = io(WEBSOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });
  }

  on(event: string, callback: (...args: any[]) => void) {
    this.socket?.on(event, callback);
  }

  emit(event: string, data: any) {
    this.socket?.emit(event, data);
  }

  disconnect() {
    this.socket?.disconnect();
  }
}

export const socketService = new SocketService();
```

### 3. 如何优化大列表性能？

```typescript
// 使用FlatList + memo
const renderItem = ({ item }: { item: Feed }) => (
  <FeedCard feed={item} />
);

const MemoizedFeedCard = React.memo(FeedCard);

<FlatList
  data={feeds}
  renderItem={({ item }) => <MemoizedFeedCard feed={item} />}
  keyExtractor={item => item.id}
  // 性能优化配置
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  windowSize={5}
  initialNumToRender={10}
  onEndReachedThreshold={0.5}
  onEndReached={loadMore}
  // 使用getItemLayout（如果item高度固定）
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

### 4. 如何处理图片上传？

```typescript
import ImagePicker from 'react-native-image-crop-picker';

const uploadImage = async () => {
  try {
    // 选择图片
    const image = await ImagePicker.openPicker({
      width: 800,
      height: 800,
      cropping: true,
      compressImageQuality: 0.8,
      mediaType: 'photo',
    });

    // 压缩（可选）
    const compressedImage = await ImageResizer.createResizedImage(
      image.path,
      800,
      800,
      'JPEG',
      80
    );

    // 上传
    const formData = new FormData();
    formData.append('file', {
      uri: compressedImage.uri,
      type: 'image/jpeg',
      name: 'upload.jpg',
    });

    const result = await axios.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = progressEvent.loaded / progressEvent.total;
        setUploadProgress(progress);
      },
    });

    return result.data.url;
  } catch (error) {
    console.error('Image upload failed:', error);
    throw error;
  }
};
```

---

## 总结

本开发指南提供了Spirit Radar前端开发的完整路线和规范。

**下一步**:
1. 阅读 `FRONTEND_REQUIREMENTS.md` 了解功能需求
2. 阅读 `FRONTEND_UI_UX_DESIGN.md` 了解设计规范
3. 阅读 `FRONTEND_COMPONENT_LIBRARY.md` 了解组件库
4. 开始编码！

**相关资源**:
- [React Native官方文档](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [TypeScript](https://www.typescriptlang.org/)

---

**文档版本**: v1.0.0  
**创建时间**: 2025年11月25日  
**维护者**: Spirit Radar前端团队

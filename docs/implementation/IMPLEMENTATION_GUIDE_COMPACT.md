# 《精神雷达》实施指南（精简版）
# Spirit Radar Implementation Guide (Compact)

> 📌 **进度**: 35% → 100% | **周期**: 8周 | **原则**: 中英双语 | 统一工厂类 | 千万级性能

---

## 📅 8周计划总览

| 阶段 | 任务 | 产出 | 进度 |
|------|------|------|------|
| W1 | 统一工厂类 | Log/Cache/Exception/Validator/Event Factory | 35%→45% |
| W2 | 社交功能 | Post/Comment/Like/Follow | 45%→55% |
| W3 | 视觉升级 | Skia雷达/粒子特效/礼物动画 | 55%→65% |
| W4 | 性能优化 | 数据库/缓存/前端优化 | 65%→75% |
| W5 | 运营功能 | VIP/埋点/推送/分享 | 75%→85% |
| W6 | 风控体系 | 限流/敏感词/反作弊/审核 | 85%→90% |
| W7 | 全面测试 | 单元/集成/压力测试 | 90%→95% |
| W8 | 上线准备 | CI/CD/监控/灰度发布 | 95%→100% |

---

# Week 1: 统一工厂类体系

## 文件结构
```bash
apps/backend/src/common/
├── factories/
│   ├── LogFactory.ts          # 日志工厂
│   ├── CacheFactory.ts        # 缓存工厂
│   ├── ExceptionFactory.ts    # 异常工厂
│   ├── ValidatorFactory.ts    # 验证工厂
│   └── EventFactory.ts        # 事件工厂
├── modules/
│   ├── log-factory.module.ts
│   └── common-factory.module.ts
└── filters/
    └── global-exception.filter.ts
```

## 1. LogFactory（日志工厂）

**核心方法**:
```typescript
log(message, context?, metadata?)      // 信息日志
error(message, trace?, context?, meta?) // 错误日志
warn/debug/verbose()                    // 其他级别
performance(action, durationMs, meta?)  // 性能日志
business(event, userId?, meta?)         // 业务日志
```

**使用示例**:
```typescript
constructor(private readonly logFactory: LogFactory) {}

async someMethod() {
  const start = Date.now();
  this.logFactory.log('操作开始', 'ServiceName');
  // ... 业务逻辑
  this.logFactory.performance('someMethod', Date.now() - start);
}
```

**验收**: 在Radar/Auth/Gift Service中替换Logger

---

## 2. CacheFactory（缓存工厂）

**核心方法**:
```typescript
set<T>(key, value, ttl?)          // 设置缓存
get<T>(key)                        // 获取缓存
getOrSet<T>(key, factory, ttl?)   // 缓存穿透保护
del(key)                           // 删除缓存
getClient()                        // 获取Redis客户端
```

**使用示例**:
```typescript
// 缓存穿透保护
const users = await this.cacheFactory.getOrSet(
  `nearby:${userId}`,
  () => this.fetchFromDB(userId),
  60
);

// Geo操作使用原始客户端
const redis = this.cacheFactory.getClient();
await redis.geoadd('key', lng, lat, member);
```

**验收**: 替代所有直接Redis操作

---

## 3. ExceptionFactory（异常工厂）

**核心方法**:
```typescript
userNotFound(userId)
invalidCredentials()
insufficientBalance(required, current)
giftNotFound(giftId)
internalError(error)
```

**错误码枚举**:
```typescript
enum ErrorCode {
  USER_NOT_FOUND,
  INVALID_CREDENTIALS,
  INSUFFICIENT_BALANCE,
  // ...
}
```

**全局过滤器**:
```typescript
// apps/backend/src/main.ts
const logFactory = app.get(LogFactory);
app.useGlobalFilters(new GlobalExceptionFilter(logFactory));
```

**验收**: 统一错误响应格式

---

## 4. ValidatorFactory（验证工厂）

**核心方法**:
```typescript
validateDto(dto)                      // DTO验证
validatePhone(phone)                  // 手机号验证
validateCoordinates(lat, lng)        // 坐标验证
validateEmail(email)                  // 邮箱验证
validateUUID(id)                      // UUID验证
```

**使用示例**:
```typescript
@Post('location')
async updateLocation(@Body() dto: UpdateLocationDto) {
  await this.validatorFactory.validateDto(dto);
  if (!this.validatorFactory.validateCoordinates(dto.lat, dto.lng)) {
    throw new BadRequestException('Invalid coordinates');
  }
  // ...
}
```

**验收**: 应用于所有Controller

---

## 5. EventFactory（事件工厂）

**事件枚举**:
```typescript
enum EventName {
  USER_REGISTERED = 'user.registered',
  LOCATION_UPDATED = 'location.updated',
  GIFT_SENT = 'gift.sent',
  POST_CREATED = 'post.created',
}
```

**发布事件**:
```typescript
this.eventFactory.emitUserRegistered(userId, phone);
this.eventFactory.emitGiftSent(senderId, receiverId, giftId, amount);
```

**监听事件**:
```typescript
@Injectable()
export class UserListener {
  @OnEvent(EventName.USER_REGISTERED)
  handleUserRegistered(payload) {
    // 发送欢迎邮件、初始化画像
  }
}
```

**验收**: 至少3个事件场景

---

# Week 2: 社交功能完整实现

## 数据模型补充

**Prisma Schema**:
```prisma
model Comment {
  id        String  @id @default(uuid())
  postId    String
  authorId  String
  content   String
  replyToId String?
  likeCount Int     @default(0)
  createdAt DateTime @default(now())
  // 关系省略
}

model Like {
  id         String @id @default(uuid())
  userId     String
  targetType String // post/comment
  targetId   String
  @@unique([userId, targetType, targetId])
}

model Follow {
  id          String @id @default(uuid())
  followerId  String
  followingId String
  @@unique([followerId, followingId])
}
```

**执行迁移**:
```bash
npx prisma migrate dev --name add_social_features
```

## API接口清单

### Post APIs
```
POST   /api/posts              # 创建动态
GET    /api/posts              # 获取动态列表
GET    /api/posts/:id          # 获取单个动态
PATCH  /api/posts/:id          # 更新动态
DELETE /api/posts/:id          # 删除动态
POST   /api/posts/:id/like     # 点赞动态
DELETE /api/posts/:id/like     # 取消点赞
```

### Comment APIs
```
POST   /api/posts/:id/comments       # 创建评论
GET    /api/posts/:id/comments       # 获取评论列表
DELETE /api/comments/:id             # 删除评论
POST   /api/comments/:id/like        # 点赞评论
```

### Follow APIs
```
POST   /api/users/:id/follow         # 关注用户
DELETE /api/users/:id/follow         # 取消关注
GET    /api/users/:id/followers      # 获取粉丝列表
GET    /api/users/:id/following      # 获取关注列表
```

## 移动端状态管理（Zustand）

**安装依赖**:
```bash
cd apps/mobile
npm install zustand
```

**创建Store**:

**文件**: `apps/mobile/src/stores/authStore.ts`

```typescript
import { create } from 'zustand';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: (user, token) => set({ user, token, isAuthenticated: true }),
  logout: () => set({ user: null, token: null, isAuthenticated: false }),
}));
```

**文件**: `apps/mobile/src/stores/feedStore.ts`

```typescript
import { create } from 'zustand';

interface FeedState {
  posts: Post[];
  loading: boolean;
  fetchPosts: () => Promise<void>;
  likePost: (postId: string) => Promise<void>;
  createPost: (content: string) => Promise<void>;
}

export const useFeedStore = create<FeedState>((set, get) => ({
  posts: [],
  loading: false,
  fetchPosts: async () => {
    set({ loading: true });
    const posts = await api.getPosts();
    set({ posts, loading: false });
  },
  likePost: async (postId) => {
    await api.likePost(postId);
    // 更新本地状态
  },
  createPost: async (content) => {
    const post = await api.createPost(content);
    set({ posts: [post, ...get().posts] });
  },
}));
```

**在组件中使用**:
```typescript
import { useFeedStore } from '../stores/feedStore';

export function FeedScreen() {
  const { posts, loading, fetchPosts } = useFeedStore();
  
  useEffect(() => {
    fetchPosts();
  }, []);
  
  return (
    <View>
      {posts.map(post => <PostCard key={post.id} post={post} />)}
    </View>
  );
}
```

**验收清单**:
- [ ] Post CRUD API完整实现
- [ ] Comment/Like/Follow API完整实现
- [ ] 移动端Zustand集成
- [ ] FeedScreen完整UI实现
- [ ] 社交功能端到端测试通过

---

# Week 3-4: 视觉升级与性能优化

## Week 3: Skia雷达与动画

### 安装依赖
```bash
cd apps/mobile
npm install @shopify/react-native-skia react-native-reanimated
npx pod-install # iOS only
```

### Skia雷达实现（简化版）

**文件**: `apps/mobile/src/components/RadarScannerSkia.tsx`

```typescript
import { Canvas, Circle, Group, LinearGradient, vec } from '@shopify/react-native-skia';
import { useSharedValue, withRepeat, withTiming, useAnimatedStyle } from 'react-native-reanimated';

export function RadarScannerSkia({ users }) {
  const rotation = useSharedValue(0);
  
  useEffect(() => {
    rotation.value = withRepeat(withTiming(360, { duration: 3000 }), -1);
  }, []);
  
  return (
    <Canvas style={{ flex: 1 }}>
      <Group transform={[{ rotate: rotation }]}>
        {/* 扫描线 */}
        <LinearGradient /* ... */ />
      </Group>
      
      {/* 用户节点 */}
      {users.map(user => (
        <Circle key={user.id} cx={user.x} cy={user.y} r={10} />
      ))}
    </Canvas>
  );
}
```

### 礼物动画（贝塞尔曲线）

```typescript
import Animated, { useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';

export function GiftAnimation({ from, to }) {
  const progress = useSharedValue(0);
  
  const animatedStyle = useAnimatedStyle(() => {
    const x = /* 贝塞尔曲线计算 */;
    const y = /* 贝塞尔曲线计算 */;
    return { transform: [{ translateX: x }, { translateY: y }] };
  });
  
  useEffect(() => {
    progress.value = withTiming(1, { duration: 1000, easing: Easing.bezier(0.42, 0, 0.58, 1) });
  }, []);
  
  return <Animated.View style={animatedStyle}>{/* 礼物图标 */}</Animated.View>;
}
```

**验收**: 60fps流畅度

## Week 4: 性能优化

### 后端优化

**数据库索引**:
```sql
CREATE INDEX idx_user_location ON "User"(city, "lastLat", "lastLng");
CREATE INDEX idx_post_created ON "Post"("createdAt" DESC);
CREATE INDEX idx_like_target ON "Like"("targetType", "targetId");
```

**缓存策略**:
```typescript
// 热数据30分钟TTL
await this.cacheFactory.set(`user:${userId}`, user, 1800);

// 附近用户1分钟TTL
await this.cacheFactory.set(`nearby:${key}`, users, 60);

// 动态列表5分钟TTL
await this.cacheFactory.set(`feed:page:${page}`, posts, 300);
```

### 移动端优化

**FlashList替代FlatList**:
```bash
npm install @shopify/flash-list
```

```typescript
import { FlashList } from '@shopify/flash-list';

<FlashList
  data={posts}
  renderItem={({ item }) => <PostCard post={item} />}
  estimatedItemSize={200}
/>
```

**图片优化**:
```bash
npm install react-native-fast-image
```

```typescript
import FastImage from 'react-native-fast-image';

<FastImage
  source={{ uri: user.avatar, priority: FastImage.priority.high }}
  style={{ width: 50, height: 50 }}
  resizeMode={FastImage.resizeMode.cover}
/>
```

**验收**: LBS查询P95<200ms, 首屏加载<2s

---

# Week 5-6: 运营功能与风控

## Week 5: 运营功能

### VIP会员体系

**Prisma Schema**:
```prisma
model VIPOrder {
  id        String   @id @default(uuid())
  userId    String
  planType  String   // month/year
  amount    Float
  status    String   // pending/paid/expired
  expireAt  DateTime
  createdAt DateTime @default(now())
}
```

**APIs**:
```
GET  /api/vip/plans      # 获取VIP套餐
POST /api/vip/purchase   # 购买VIP
GET  /api/vip/status     # 查询VIP状态
```

### 数据埋点

**文件**: `apps/mobile/src/services/Analytics.ts`

```typescript
export class Analytics {
  track(event: string, properties?: any) {
    // 发送到埋点服务器
    fetch('https://analytics.example.com/track', {
      method: 'POST',
      body: JSON.stringify({ event, properties, timestamp: Date.now() }),
    });
  }
  
  pageView(screenName: string) {
    this.track('page_view', { screen: screenName });
  }
  
  userAction(action: string, target: string) {
    this.track('user_action', { action, target });
  }
}
```

**使用**:
```typescript
analytics.track('gift_sent', { giftId, receiverId, amount: 100 });
analytics.pageView('RadarScreen');
analytics.userAction('click', 'send_gift_button');
```

## Week 6: 风控体系

### 接口限流

**文件**: `apps/backend/src/common/guards/rate-limit.guard.ts`

```typescript
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly cacheFactory: CacheFactory) {}
  
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;
    const key = `rate:${userId}:${request.path}`;
    
    const count = await this.cacheFactory.getClient().incr(key);
    if (count === 1) {
      await this.cacheFactory.getClient().expire(key, 60);
    }
    
    return count <= 100; // 每分钟100次
  }
}
```

### 敏感词过滤

```typescript
export class SensitiveWordFilter {
  private readonly words = new Set(['敏感词1', '敏感词2']);
  
  filter(text: string): string {
    let result = text;
    this.words.forEach(word => {
      result = result.replace(new RegExp(word, 'g'), '***');
    });
    return result;
  }
  
  contains(text: string): boolean {
    return Array.from(this.words).some(word => text.includes(word));
  }
}
```

**验收**: 限流生效、敏感词过滤正确

---

# Week 7-8: 测试与上线

## Week 7: 全面测试

### 单元测试
```bash
npm test -- --coverage
```

### 压力测试
```bash
# 使用Apache Bench
ab -n 10000 -c 100 http://localhost:3000/api/radar/nearby

# 使用Artillery
artillery quick --count 1000 --num 10 http://localhost:3000/api/posts
```

### 集成测试
```typescript
describe('Post API E2E', () => {
  it('应该成功创建动态', async () => {
    const response = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ content: '测试动态' });
    expect(response.status).toBe(201);
  });
});
```

## Week 8: 上线准备

### CI/CD Pipeline

**文件**: `.github/workflows/deploy.yml`

```yaml
name: Deploy
on:
  push:
    branches: [main]
    
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Install dependencies
        run: npm install
      - name: Run tests
        run: npm test
      - name: Build
        run: npm run build
      - name: Deploy
        run: ./deploy.sh
```

### 监控告警（Prometheus）

```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'spirit-radar'
    static_configs:
      - targets: ['localhost:3000']
```

### 环境变量检查清单

- [ ] DATABASE_URL 配置正确
- [ ] REDIS_HOST 配置正确
- [ ] JWT_SECRET 已更换生产密钥
- [ ] OPENIM配置正确
- [ ] MINIO配置正确
- [ ] 日志级别设置为 `info`
- [ ] 启用文件日志和远程日志

---

## 📋 总验收清单

### 功能完整度
- [ ] 所有核心功能100%实现
- [ ] 所有API接口通过Postman测试
- [ ] 移动端所有页面完整实现

### 代码质量
- [ ] 所有代码中英双语注释
- [ ] 所有模块使用统一工厂类
- [ ] Code Review 100%通过
- [ ] 无P0/P1级Bug

### 性能指标
- [ ] LBS查询P95 < 200ms
- [ ] 接口QPS > 50,000
- [ ] 前端FPS > 55
- [ ] 崩溃率 < 0.1%
- [ ] 测试覆盖率 > 80%

### 安全合规
- [ ] 所有接口JWT鉴权
- [ ] 敏感数据加密存储
- [ ] 接口限流保护
- [ ] 敏感词过滤
- [ ] HTTPS部署

---

**🎉 完成标志**: 所有验收清单项通过 → 项目可上线

**📚 相关文档**: 
- 产品需求: `docs/01-产品需求文档PRD.md`
- 技术架构: `docs/PROJECT_ROADMAP_10M.md`
- API文档: 自动生成（Swagger）

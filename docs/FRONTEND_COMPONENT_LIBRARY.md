# 🧩 Spirit Radar 组件库文档

## 📋 组件目录

### 基础组件
- [Button 按钮](#button-按钮)
- [Input 输入框](#input-输入框)
- [Avatar 头像](#avatar-头像)
- [Badge 徽章](#badge-徽章)
- [Tag 标签](#tag-标签)

### 数据展示
- [Card 卡片](#card-卡片)
- [List 列表](#list-列表)
- [Image 图片](#image-图片)
- [Video 视频](#video-视频)

### 反馈组件
- [Toast 提示](#toast-提示)
- [Modal 模态框](#modal-模态框)
- [Loading 加载](#loading-加载)
- [Empty 空状态](#empty-空状态)

### 业务组件
- [RadarMap 雷达地图](#radarmap-雷达地图)
- [FeedCard 动态卡片](#feedcard-动态卡片)
- [ChatBubble 聊天气泡](#chatbubble-聊天气泡)
- [GiftEffect 礼物特效](#gifteffect-礼物特效)

---

## Button 按钮

### 基本用法

```tsx
import { Button } from '@/components';

<Button onPress={() => console.log('clicked')}>
  点击我
</Button>
```

### 按钮类型

```tsx
// 主按钮
<Button variant="primary">主按钮</Button>

// 次要按钮
<Button variant="secondary">次要按钮</Button>

// 文字按钮
<Button variant="text">文字按钮</Button>

// 危险按钮
<Button variant="danger">危险按钮</Button>
```

### 按钮尺寸

```tsx
<Button size="small">小按钮</Button>
<Button size="medium">中按钮</Button>
<Button size="large">大按钮</Button>
```

### 按钮状态

```tsx
// 加载状态
<Button loading={true}>加载中...</Button>

// 禁用状态
<Button disabled={true}>已禁用</Button>

// 全宽按钮
<Button fullWidth={true}>全宽按钮</Button>
```

### 带图标

```tsx
import { Icon } from '@/components';

<Button icon={<Icon name="send" />}>
  发送
</Button>

// 仅图标
<Button icon={<Icon name="heart" />} iconOnly />
```

### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| variant | 按钮类型 | `primary` \| `secondary` \| `text` \| `danger` | `primary` |
| size | 按钮尺寸 | `small` \| `medium` \| `large` | `medium` |
| loading | 加载状态 | `boolean` | `false` |
| disabled | 禁用状态 | `boolean` | `false` |
| fullWidth | 全宽 | `boolean` | `false` |
| icon | 图标 | `ReactNode` | - |
| iconOnly | 仅显示图标 | `boolean` | `false` |
| onPress | 点击事件 | `() => void` | - |

---

## Input 输入框

### 基本用法

```tsx
import { Input } from '@/components';

<Input
  placeholder="请输入内容"
  value={value}
  onChange={setValue}
/>
```

### 带标签

```tsx
<Input
  label="用户名"
  placeholder="请输入用户名"
  value={username}
  onChange={setUsername}
/>
```

### 带图标

```tsx
<Input
  icon={<Icon name="user" />}
  placeholder="用户名"
/>
```

### 密码输入

```tsx
<Input
  type="password"
  placeholder="请输入密码"
  secure={true}
/>
```

### 验证状态

```tsx
// 错误状态
<Input
  error="用户名不能为空"
  value={username}
/>

// 成功状态
<Input
  success={true}
  value={username}
/>
```

### 多行文本

```tsx
<Input
  multiline={true}
  numberOfLines={4}
  placeholder="输入多行文本..."
/>
```

### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| label | 标签 | `string` | - |
| placeholder | 占位符 | `string` | - |
| value | 输入值 | `string` | - |
| onChange | 变化回调 | `(value: string) => void` | - |
| type | 输入类型 | `text` \| `password` \| `email` \| `number` | `text` |
| icon | 图标 | `ReactNode` | - |
| error | 错误信息 | `string` | - |
| success | 成功状态 | `boolean` | `false` |
| secure | 密码模式 | `boolean` | `false` |
| multiline | 多行 | `boolean` | `false` |
| maxLength | 最大长度 | `number` | - |

---

## Avatar 头像

### 基本用法

```tsx
import { Avatar } from '@/components';

<Avatar src="https://example.com/avatar.jpg" />
```

### 不同尺寸

```tsx
<Avatar size="small" src={avatarUrl} />
<Avatar size="medium" src={avatarUrl} />
<Avatar size="large" src={avatarUrl} />
<Avatar size="xlarge" src={avatarUrl} />
```

### 在线状态

```tsx
<Avatar
  src={avatarUrl}
  status="online"  // online | offline | busy
/>
```

### 呼吸光环

```tsx
<Avatar
  src={avatarUrl}
  glow={true}
  glowColor="primary"
/>
```

### 徽章

```tsx
<Avatar
  src={avatarUrl}
  badge={5}  // 未读消息数
/>
```

### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| src | 头像地址 | `string` | - |
| size | 尺寸 | `small` \| `medium` \| `large` \| `xlarge` | `medium` |
| status | 在线状态 | `online` \| `offline` \| `busy` | - |
| glow | 呼吸光环 | `boolean` | `false` |
| glowColor | 光环颜色 | `primary` \| `secondary` \| `danger` | `primary` |
| badge | 徽章数字 | `number` | - |
| onPress | 点击事件 | `() => void` | - |

---

## Card 卡片

### 基本用法

```tsx
import { Card } from '@/components';

<Card>
  <Text>卡片内容</Text>
</Card>
```

### 可点击卡片

```tsx
<Card onPress={() => console.log('clicked')}>
  <Text>可点击的卡片</Text>
</Card>
```

### 全息边框

```tsx
<Card
  glowEffect={true}
  borderColor="primary"
>
  <Text>全息边框卡片</Text>
</Card>
```

### 带阴影

```tsx
<Card elevation="medium">
  <Text>带阴影的卡片</Text>
</Card>
```

### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| children | 子元素 | `ReactNode` | - |
| glowEffect | 全息边框 | `boolean` | `false` |
| borderColor | 边框颜色 | `primary` \| `secondary` | `primary` |
| elevation | 阴影程度 | `none` \| `small` \| `medium` \| `large` | `medium` |
| onPress | 点击事件 | `() => void` | - |

---

## RadarMap 雷达地图

### 基本用法

```tsx
import { RadarMap } from '@/components';

<RadarMap
  center={{ latitude: 39.9042, longitude: 116.4074 }}
  nearbyUsers={userList}
  onUserClick={handleUserClick}
/>
```

### 扫描动画

```tsx
<RadarMap
  center={location}
  nearbyUsers={users}
  scanAnimation={true}
  scanDuration={3000}
/>
```

### 筛选器

```tsx
<RadarMap
  center={location}
  nearbyUsers={users}
  filters={{
    distance: 5000,  // 5km
    age: [18, 35],
    gender: 'all',
    online: true
  }}
  onFilterChange={handleFilterChange}
/>
```

### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| center | 地图中心 | `{ latitude: number, longitude: number }` | - |
| nearbyUsers | 附近用户 | `User[]` | `[]` |
| onUserClick | 用户点击 | `(user: User) => void` | - |
| scanAnimation | 扫描动画 | `boolean` | `false` |
| scanDuration | 扫描时长 | `number` | `3000` |
| filters | 筛选条件 | `FilterOptions` | - |
| onFilterChange | 筛选变化 | `(filters: FilterOptions) => void` | - |

---

## FeedCard 动态卡片

### 基本用法

```tsx
import { FeedCard } from '@/components';

<FeedCard
  feed={feedData}
  onLike={handleLike}
  onComment={handleComment}
  onShare={handleShare}
/>
```

### 卡片数据结构

```typescript
interface Feed {
  id: string;
  author: {
    id: string;
    username: string;
    avatar: string;
  };
  content: string;
  images?: string[];
  video?: string;
  location?: {
    name: string;
    latitude: number;
    longitude: number;
  };
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  createdAt: string;
}
```

### 完整示例

```tsx
<FeedCard
  feed={{
    id: '123',
    author: {
      id: 'user-1',
      username: '张三',
      avatar: 'https://...'
    },
    content: '今天天气真好！',
    images: ['image1.jpg', 'image2.jpg'],
    location: {
      name: '北京·三里屯',
      latitude: 39.9042,
      longitude: 116.4074
    },
    likesCount: 123,
    commentsCount: 45,
    sharesCount: 10,
    isLiked: false,
    createdAt: '2025-11-25T10:00:00Z'
  }}
  onLike={handleLike}
  onComment={handleComment}
  onShare={handleShare}
  onUserClick={handleUserClick}
/>
```

---

## ChatBubble 聊天气泡

### 基本用法

```tsx
import { ChatBubble } from '@/components';

// 发送的消息
<ChatBubble
  type="sent"
  content="你好！"
  timestamp="10:23"
/>

// 接收的消息
<ChatBubble
  type="received"
  content="你好呀！"
  timestamp="10:24"
  avatar="https://..."
/>
```

### 不同消息类型

```tsx
// 文本消息
<ChatBubble type="sent" content="文本消息" />

// 图片消息
<ChatBubble
  type="received"
  messageType="image"
  imageUrl="https://..."
/>

// 语音消息
<ChatBubble
  type="sent"
  messageType="voice"
  voiceUrl="https://..."
  duration={10}  // 秒
/>

// 视频消息
<ChatBubble
  type="received"
  messageType="video"
  videoUrl="https://..."
  thumbnail="https://..."
/>
```

### 消息状态

```tsx
<ChatBubble
  type="sent"
  content="消息内容"
  status="sent"  // sending | sent | read | failed
/>
```

---

## GiftEffect 礼物特效

### 基本用法

```tsx
import { GiftEffect } from '@/components';

<GiftEffect
  gift={{
    id: 'gift-1',
    name: '精神共鸣',
    animation: require('./animations/gift-1.json'),
    duration: 3000
  }}
  onComplete={handleComplete}
/>
```

### 礼物数据结构

```typescript
interface Gift {
  id: string;
  name: string;
  icon: string;
  price: number;
  animation: any;  // Lottie动画文件
  duration: number;
  particles?: boolean;
  sound?: string;
}
```

### 全屏特效

```tsx
<GiftEffect
  gift={giftData}
  fullScreen={true}
  particles={true}
  sound="gift-sound.mp3"
  onComplete={() => console.log('特效播放完成')}
/>
```

---

## Toast 提示

### 使用方法

```tsx
import { Toast } from '@/components';

// 成功提示
Toast.success('操作成功');

// 错误提示
Toast.error('操作失败');

// 警告提示
Toast.warning('请注意');

// 普通提示
Toast.info('提示信息');

// 加载提示
Toast.loading('加载中...', 3000);
```

### 自定义配置

```tsx
Toast.show({
  type: 'success',
  message: '操作成功',
  duration: 2000,
  position: 'top',  // top | center | bottom
  icon: <Icon name="check" />
});
```

---

## Modal 模态框

### 基本用法

```tsx
import { Modal } from '@/components';

<Modal
  visible={visible}
  onClose={() => setVisible(false)}
  title="标题"
>
  <Text>模态框内容</Text>
</Modal>
```

### 确认对话框

```tsx
<Modal
  visible={visible}
  onClose={handleClose}
  title="确认删除"
  footer={
    <>
      <Button variant="text" onPress={handleClose}>
        取消
      </Button>
      <Button variant="danger" onPress={handleConfirm}>
        确认
      </Button>
    </>
  }
>
  <Text>确定要删除这条动态吗？</Text>
</Modal>
```

### 底部弹窗

```tsx
<Modal
  visible={visible}
  onClose={handleClose}
  position="bottom"
  closable={false}
>
  <ActionSheet items={actions} />
</Modal>
```

---

## Loading 加载

### 加载指示器

```tsx
import { Loading } from '@/components';

// 默认加载
<Loading />

// 带文字
<Loading message="加载中..." />

// 自定义尺寸
<Loading size="large" />

// 自定义颜色
<Loading color="primary" />
```

### 骨架屏

```tsx
<Loading.Skeleton
  type="feed"  // feed | profile | chat
  count={3}
/>
```

### 闪烁加载

```tsx
<Loading.Shimmer
  width={200}
  height={100}
/>
```

---

## Empty 空状态

### 基本用法

```tsx
import { Empty } from '@/components';

<Empty
  icon={<Icon name="inbox" />}
  title="暂无内容"
  description="快去发布第一条动态吧"
/>
```

### 带操作按钮

```tsx
<Empty
  icon={<Icon name="search" />}
  title="搜索无结果"
  description="换个关键词试试"
  action={
    <Button onPress={handleSearch}>
      重新搜索
    </Button>
  }
/>
```

---

## 总结

本组件库提供了Spirit Radar应用所需的所有基础和业务组件。

**使用指南**:
1. 所有组件遵循统一的设计规范
2. 支持TypeScript类型检查
3. 组件高度可定制
4. 性能优化（React.memo、useMemo等）

**开发规范**:
- 组件放置在 `src/components/` 目录
- 每个组件独立文件夹
- 包含：组件文件、样式文件、类型定义、测试文件
- 遵循命名规范和代码风格

**示例项目结构**:
```
src/
  components/
    Button/
      Button.tsx
      Button.styles.ts
      Button.types.ts
      Button.test.tsx
      index.ts
    Avatar/
      Avatar.tsx
      ...
```

---

**文档版本**: v1.0.0  
**创建时间**: 2025年11月25日  
**维护者**: Spirit Radar前端团队

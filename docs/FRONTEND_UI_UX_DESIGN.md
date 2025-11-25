# 🎨 Spirit Radar UI/UX设计规范

## 📋 目录

1. [设计理念](#设计理念)
2. [视觉风格](#视觉风格)
3. [设计系统](#设计系统)
4. [组件规范](#组件规范)
5. [页面设计](#页面设计)
6. [交互设计](#交互设计)
7. [动效设计](#动效设计)
8. [适配规范](#适配规范)

---

## 设计理念

### 核心概念

**赛博精神 (Cyber-Spirit)**

Spirit Radar的设计围绕"赛博精神"展开，融合科技感与人文关怀，打造独特的视觉体验。

### 设计原则

1. **沉浸式体验** - 通过强烈的视觉冲击创造沉浸感
2. **直觉操作** - 符合用户心智模型的交互设计
3. **即时反馈** - 每个操作都有清晰的视觉/触觉反馈
4. **一致性** - 统一的设计语言贯穿全局
5. **性能优先** - 动效流畅，加载迅速

---

## 视觉风格

### 色彩体系

#### 主色板
```scss
// 主色 - 赛博紫
$primary: #7B2CBF;
$primary-light: #9D4EDD;
$primary-dark: #5A189A;

// 辅色 - 荧光青
$secondary: #00F5D4;
$secondary-light: #5FFBF1;
$secondary-dark: #00C9A7;

// 警示色
$danger: #FF0054;
$warning: #FFB800;
$success: #00F5A0;

// 中性色
$background: #10002B;     // 深邃黑紫
$surface: #240046;        // 卡片背景
$border: #3C096C;         // 边框
```

#### 渐变色
```scss
// 主渐变 - 赛博紫渐变
$gradient-primary: linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%);

// 辅助渐变 - 荧光青渐变
$gradient-secondary: linear-gradient(135deg, #00F5D4 0%, #00C9A7 100%);

// 故障渐变 - 红紫渐变
$gradient-glitch: linear-gradient(135deg, #FF0054 0%, #7B2CBF 100%);

// 深空渐变 - 背景使用
$gradient-space: linear-gradient(180deg, #10002B 0%, #240046 100%);
```

#### 语义化颜色
```scss
// 在线状态
$online: #00F5A0;
$offline: #666666;
$busy: #FF0054;

// 消息状态
$unread: #FF0054;
$read: #666666;

// 匹配度
$match-high: #FF0054;    // 高匹配 (红色)
$match-medium: #FFB800;  // 中匹配 (黄色)
$match-low: #00F5D4;     // 低匹配 (青色)
```

### 字体系统

#### 字体族
```scss
// 标题字体 - 科幻感
$font-title: 'Orbitron', 'PingFang SC', sans-serif;

// 正文字体 - 阅读性
$font-body: 'Noto Sans SC', -apple-system, system-ui, sans-serif;

// 代码字体 - 系统提示
$font-mono: 'JetBrains Mono', 'Consolas', monospace;

// 数字字体 - 数据展示
$font-number: 'Orbitron', monospace;
```

#### 字号规范
```scss
// 标题
$text-h1: 32px;  // 主标题
$text-h2: 28px;  // 次标题
$text-h3: 24px;  // 三级标题
$text-h4: 20px;  // 四级标题

// 正文
$text-body: 16px;      // 正文
$text-body-sm: 14px;   // 小字
$text-caption: 12px;   // 说明文字
$text-micro: 10px;     // 徽章文字

// 行高
$line-height-tight: 1.2;
$line-height-normal: 1.5;
$line-height-loose: 1.8;
```

### 图标系统

#### 图标库
- **主图标**: [Feather Icons](https://feathericons.com/)
- **辅助图标**: [Ionicons](https://ionic.io/ionicons)
- **自定义图标**: SVG格式，统一风格

#### 图标规范
```typescript
// 图标大小
const IconSize = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 48
};

// 图标颜色
const IconColor = {
  primary: '#7B2CBF',
  secondary: '#00F5D4',
  muted: '#666666',
  inverse: '#FFFFFF'
};
```

---

## 设计系统

### 间距系统

```scss
// 8px网格系统
$space-xs: 4px;
$space-sm: 8px;
$space-md: 16px;
$space-lg: 24px;
$space-xl: 32px;
$space-2xl: 48px;
$space-3xl: 64px;

// 组件间距
$component-spacing: 16px;
$section-spacing: 24px;
$page-padding: 16px;
```

### 圆角系统

```scss
$radius-sm: 4px;    // 小圆角 - 标签、徽章
$radius-md: 8px;    // 中圆角 - 按钮、输入框
$radius-lg: 12px;   // 大圆角 - 卡片
$radius-xl: 16px;   // 超大圆角 - 底部弹窗
$radius-full: 9999px; // 完全圆形 - 头像、按钮
```

### 阴影系统

```scss
// 卡片阴影
$shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1);
$shadow-md: 0 4px 16px rgba(0, 0, 0, 0.15);
$shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.2);

// 霓虹阴影
$shadow-neon-primary: 0 0 20px rgba(123, 44, 191, 0.6);
$shadow-neon-secondary: 0 0 20px rgba(0, 245, 212, 0.6);
$shadow-neon-danger: 0 0 20px rgba(255, 0, 84, 0.6);
```

### 层级系统

```typescript
const ZIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  modal: 1200,
  popover: 1300,
  tooltip: 1400,
  toast: 1500
};
```

---

## 组件规范

### 1. 按钮组件

#### 主按钮
```typescript
<Button
  variant="primary"
  size="large"
  fullWidth={false}
  loading={false}
  disabled={false}
  icon={<Icon name="send" />}
  onPress={handlePress}
>
  发送信号
</Button>
```

**样式规范**:
```scss
.button-primary {
  background: $gradient-primary;
  color: #FFFFFF;
  height: 48px;
  padding: 0 24px;
  border-radius: $radius-full;
  font-size: $text-body;
  font-weight: 600;
  box-shadow: $shadow-neon-primary;
  
  // 按下效果
  &:active {
    transform: scale(0.95);
    box-shadow: 0 0 10px rgba(123, 44, 191, 0.4);
  }
  
  // 禁用状态
  &:disabled {
    opacity: 0.5;
    box-shadow: none;
  }
}
```

#### 次要按钮
```scss
.button-secondary {
  background: transparent;
  border: 2px solid $secondary;
  color: $secondary;
  
  &:active {
    background: rgba(0, 245, 212, 0.1);
  }
}
```

#### 文字按钮
```scss
.button-text {
  background: transparent;
  color: $primary;
  padding: 8px 16px;
}
```

### 2. 输入框组件

```typescript
<Input
  label="用户名"
  placeholder="输入用户名"
  value={username}
  onChange={handleChange}
  error={errorMessage}
  icon={<Icon name="user" />}
  secure={false}
  maxLength={20}
/>
```

**样式规范**:
```scss
.input-wrapper {
  margin-bottom: $space-md;
  
  .input-label {
    font-size: $text-body-sm;
    color: $secondary;
    margin-bottom: $space-xs;
  }
  
  .input-field {
    background: rgba(36, 0, 70, 0.5);
    border: 1px solid $border;
    border-radius: $radius-md;
    height: 48px;
    padding: 0 16px;
    color: #FFFFFF;
    font-size: $text-body;
    
    &:focus {
      border-color: $primary;
      box-shadow: $shadow-neon-primary;
    }
    
    &::placeholder {
      color: #666666;
    }
  }
  
  .input-error {
    color: $danger;
    font-size: $text-caption;
    margin-top: $space-xs;
  }
}
```

### 3. 卡片组件

```typescript
<Card
  elevation="md"
  borderColor="primary"
  glowEffect={true}
  onPress={handlePress}
>
  {children}
</Card>
```

**样式规范**:
```scss
.card {
  background: $surface;
  border-radius: $radius-lg;
  padding: $space-md;
  box-shadow: $shadow-md;
  
  // 全息边框效果
  &.card-glow {
    border: 1px solid transparent;
    background-image: 
      linear-gradient($surface, $surface),
      $gradient-primary;
    background-origin: border-box;
    background-clip: padding-box, border-box;
  }
}
```

### 4. 头像组件

```typescript
<Avatar
  src={avatarUrl}
  size="large"
  status="online"
  badge={unreadCount}
  glowColor="primary"
/>
```

**样式规范**:
```scss
.avatar {
  position: relative;
  border-radius: 50%;
  overflow: hidden;
  
  // 尺寸
  &.avatar-sm { width: 32px; height: 32px; }
  &.avatar-md { width: 48px; height: 48px; }
  &.avatar-lg { width: 64px; height: 64px; }
  &.avatar-xl { width: 96px; height: 96px; }
  
  // 呼吸光环
  &.avatar-glow::after {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    border-radius: 50%;
    border: 2px solid $primary;
    animation: pulse 2s ease-in-out infinite;
  }
  
  // 在线状态
  .status-indicator {
    position: absolute;
    bottom: 2px;
    right: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid $background;
    background: $online;
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.05); }
}
```

---

## 页面设计

### 1. 登录页

```
┌─────────────────────────────┐
│                             │
│     [Logo]                  │
│  SPIRIT RADAR               │
│                             │
│  Scan Your Spirit Radius... │
│                             │
│  ┌───────────────────────┐  │
│  │ 📱 手机号            │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │ 🔒 密码              │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │      登 录            │  │ ← 主按钮
│  └───────────────────────┘  │
│                             │
│  忘记密码? | 注册账号       │
│                             │
│  ─────── 或者 ───────       │
│                             │
│  [微信] [QQ] [微博]         │  ← 第三方登录
│                             │
└─────────────────────────────┘
```

### 2. 雷达首页

```
┌─────────────────────────────┐
│ ≡  [当前城市: 北京]  🔍     │ ← 顶部栏
├─────────────────────────────┤
│                             │
│         [地图背景]          │
│                             │
│    ●  ◉  ●  [雷达扫描]      │ ← 用户光点
│  ●     YOU     ●            │
│    ●  ●  ●  ●               │
│                             │
│  ┌─────────────────────┐    │
│  │ 张三  500m  85%     │    │ ← 用户卡片
│  │ [头像]  [打招呼]     │    │
│  └─────────────────────┘    │
│                             │
├─────────────────────────────┤
│  [雷达] [广场] [➕] [消息] [我的] │ ← 底部Dock
└─────────────────────────────┘
```

### 3. 动态广场

```
┌─────────────────────────────┐
│      信号塔  🔍  📍         │ ← 顶部
├─────────────────────────────┤
│  ┌─────────────────────┐    │
│  │ 👤 张三  2km  刚刚   │    │
│  │                     │    │
│  │ 今天天气不错...      │    │
│  │ [图片]  [图片]       │    │
│  │                     │    │
│  │ ❤️ 123  💬 45  ⏩ 10 │    │
│  └─────────────────────┘    │
│                             │
│  ┌─────────────────────┐    │
│  │ 👤 李四  5km  10分钟 │    │
│  │                     │    │
│  │ 晚上约吗？           │    │
│  │ 📍 北京·三里屯       │    │
│  │                     │    │
│  │ ❤️ 89  💬 12  ⏩ 3   │    │
│  └─────────────────────┘    │
│                             │
└─────────────────────────────┘
```

### 4. 聊天页

```
┌─────────────────────────────┐
│ ← 张三 ●  [视频] [电话]     │ ← 顶部栏
├─────────────────────────────┤
│                             │
│  ┌─────────────┐            │
│  │ 你好！      │ 10:23     │ ← 对方消息
│  └─────────────┘            │
│                             │
│            ┌─────────────┐  │
│       10:24 │ 你好呀！    │  │ ← 我的消息
│            └─────────────┘  │
│                             │
│  ┌─────────────┐            │
│  │ [图片]      │ 10:25     │
│  └─────────────┘            │
│                             │
│            [全屏礼物特效]    │ ← 礼物动画
│                             │
├─────────────────────────────┤
│ [🎤] [输入框...] [😊] [🎁]  │ ← 输入栏
└─────────────────────────────┘
```

---

## 交互设计

### 1. 手势操作

| 手势 | 触发页面 | 效果 |
|------|---------|------|
| **长按** | 雷达页 | 开始扫描动画 |
| **双击** | 动态卡片 | 点赞 + 心跳动画 |
| **左滑** | 消息列表 | 显示删除/置顶按钮 |
| **右滑** | 任意页面 | 返回上一页 |
| **下拉** | 列表页 | 刷新数据 |
| **上滑** | 列表页 | 加载更多 |
| **双指缩放** | 地图 | 缩放地图 |
| **三指下滑** | 任意页面 | 返回首页 |

### 2. 状态反馈

#### 加载状态
```typescript
<LoadingIndicator
  type="spinner"  // spinner | skeleton | shimmer
  color="primary"
  size="large"
  message="加载中..."
/>
```

#### 空状态
```typescript
<EmptyState
  icon={<Icon name="inbox" />}
  title="暂无内容"
  description="快去发布第一条动态吧"
  action={<Button>立即发布</Button>}
/>
```

#### 错误状态
```typescript
<ErrorState
  icon={<Icon name="alert-circle" />}
  title="加载失败"
  description="网络连接失败，请重试"
  retry={handleRetry}
/>
```

### 3. 过渡动画

```typescript
// 页面切换
const PageTransition = {
  type: 'slide',
  duration: 300,
  easing: 'ease-out'
};

// 模态框弹出
const ModalTransition = {
  type: 'fade-scale',
  duration: 250,
  easing: 'spring'
};

// 列表项动画
const ListItemTransition = {
  type: 'slide-fade',
  duration: 200,
  stagger: 50  // 依次延迟
};
```

---

## 动效设计

### 1. 雷达扫描动画

```scss
@keyframes radar-scan {
  0% {
    transform: rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: rotate(360deg);
    opacity: 0.3;
  }
}

.radar-scanner {
  width: 300px;
  height: 300px;
  border-radius: 50%;
  border: 2px solid $primary;
  position: relative;
  animation: radar-scan 3s linear infinite;
  
  &::after {
    content: '';
    position: absolute;
    width: 100%;
    height: 50%;
    background: linear-gradient(
      to bottom,
      rgba(123, 44, 191, 0.5),
      transparent
    );
    transform-origin: center bottom;
  }
}
```

### 2. 点赞动画

```typescript
const LikeAnimation = () => {
  return (
    <Animated.View style={animatedStyle}>
      <Heart color="#FF0054" />
    </Animated.View>
  );
};

// 动画配置
const animatedStyle = {
  transform: [
    { scale: scaleAnim },
    { rotate: rotateAnim }
  ],
  opacity: opacityAnim
};
```

### 3. 礼物特效

```typescript
const GiftAnimation = ({ gift }) => {
  return (
    <View style={styles.fullScreen}>
      {/* 粒子效果 */}
      <ParticleEffect count={50} />
      
      {/* 礼物模型 */}
      <Lottie
        source={gift.animation}
        autoPlay
        loop={false}
      />
      
      {/* 文字提示 */}
      <Text style={styles.giftText}>
        收到 {gift.name}
      </Text>
    </View>
  );
};
```

---

## 适配规范

### 1. 响应式断点

```typescript
const Breakpoints = {
  xs: 320,   // 小屏手机
  sm: 375,   // 常规手机
  md: 414,   // 大屏手机
  lg: 768,   // 平板
  xl: 1024   // 大平板/桌面
};
```

### 2. 安全区域

```typescript
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Component = () => {
  const insets = useSafeAreaInsets();
  
  return (
    <View style={{
      paddingTop: insets.top,
      paddingBottom: insets.bottom,
      paddingLeft: insets.left,
      paddingRight: insets.right
    }}>
      {content}
    </View>
  );
};
```

### 3. 暗黑模式

```typescript
// 当前仅支持暗黑模式
// 未来可扩展亮色模式

const theme = {
  dark: {
    background: '#10002B',
    surface: '#240046',
    primary: '#7B2CBF',
    text: '#FFFFFF'
  },
  // light: { ... }  // 预留
};
```

---

## 总结

本UI/UX设计规范提供了Spirit Radar应用的完整视觉和交互指南。

**设计文件**:
- Figma设计稿: `spirit-radar-design.fig`
- 图标资源: `assets/icons/`
- 插画资源: `assets/illustrations/`
- 动效资源: `assets/animations/`

**参考资源**:
- [Material Design](https://material.io/design)
- [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Ant Design Mobile](https://mobile.ant.design/)

---

**文档版本**: v1.0.0  
**创建时间**: 2025年11月25日  
**维护者**: Spirit Radar设计团队

# 💬 聊天功能扩展实施方案

## 🎯 目标

扩展ChatScreen以支持完整的社交聊天功能，支持8种消息类型：
1. 📝 文字 - 已有基础实现
2. 🖼️ 图片 - 需要增强
3. 😊 表情 - 新增
4. 🎤 语音 - 新增
5. 📹 视频 - 新增
6. 📍 位置 - 新增
7. 📎 文件 - 新增
8. 🎁 打赏 - 需要集成

---

## 📋 实施计划

### Phase 1: 扩展OpenIM消息类型支持 ✅

**文件**: `services/OpenIMService.ts`

需要添加的方法：
```typescript
// 图片消息
async sendImageMessage(userID: string, imagePath: string): Promise<MessageItem>

// 语音消息
async sendVoiceMessage(userID: string, voicePath: string, duration: number): Promise<MessageItem>

// 视频消息
async sendVideoMessage(userID: string, videoPath: string, duration: number, snapshot: string): Promise<MessageItem>

// 位置消息
async sendLocationMessage(userID: string, latitude: number, longitude: number, description: string): Promise<MessageItem>

// 文件消息
async sendFileMessage(userID: string, filePath: string, fileName: string): Promise<MessageItem>

// 自定义消息（用于表情和打赏）
async sendCustomMessage(userID: string, data: any): Promise<MessageItem>
```

### Phase 2: 创建多媒体输入组件 🚧

**文件**: `components/MessageInput.tsx`

**功能**:
- ✅ 文字输入框
- 🔧 更多按钮（展开功能面板）
- 🔧 功能面板：
  - 🖼️ 相册选择
  - 📷 拍照
  - 🎤 语音录制
  - 📹 视频录制
  - 📍 位置选择
  - 📎 文件选择
  - 😊 表情选择
  - 🎁 打赏礼物

**UI布局**:
```
┌─────────────────────────┐
│ [+] [输入框...] [发送]   │ ← 默认状态
└─────────────────────────┘

点击[+]展开:
┌─────────────────────────┐
│ [−] [输入框...] [发送]   │
├─────────────────────────┤
│ ┌─────┬─────┬─────┬───┐ │
│ │🖼️相册│📷拍照│🎤语音│📹视频│ │
│ └─────┴─────┴─────┴───┘ │
│ ┌─────┬─────┬─────┬───┐ │
│ │📍位置│📎文件│😊表情│🎁打赏│ │
│ └─────┴─────┴─────┴───┘ │
└─────────────────────────┘
```

### Phase 3: 扩展MessageBubble支持多种类型 🚧

**文件**: `components/MessageBubble.tsx`

需要支持的消息类型渲染：

**文字消息** (已有):
```
┌──────────────┐
│ 你好！       │
│ 10:30      │
└──────────────┘
```

**图片消息**:
```
┌──────────────┐
│ ┌──────────┐ │
│ │  [图片]  │ │
│ └──────────┘ │
│ 10:30       │
└──────────────┘
```

**语音消息**:
```
┌──────────────┐
│ 🎤 [播放] 3" │
│ 10:30       │
└──────────────┘
```

**视频消息**:
```
┌──────────────┐
│ ┌──────────┐ │
│ │ ▶️ [预览] │ │
│ └──────────┘ │
│ 10:30       │
└──────────────┘
```

**位置消息**:
```
┌──────────────┐
│ 📍 [地图预览] │
│ 北京市朝阳区   │
│ 10:30       │
└──────────────┘
```

**文件消息**:
```
┌──────────────┐
│ 📎 文件名.pdf│
│ 2.5 MB     │
│ [下载]      │
│ 10:30       │
└──────────────┘
```

**表情消息**:
```
┌──────────────┐
│     😊       │
│ 10:30       │
└──────────────┘
```

**打赏消息**:
```
┌──────────────┐
│ 🎁 送了礼物   │
│ 🌹 玫瑰 x3   │
│ ⚡ 45金币    │
│ 10:30       │
└──────────────┘
```

### Phase 4: 媒体选择和上传 🚧

**需要的依赖库**:
```json
{
  "expo-image-picker": "~14.x",      // 图片/视频选择
  "expo-media-library": "~15.x",     // 媒体库访问
  "expo-camera": "~14.x",            // 相机
  "expo-av": "~13.x",                // 音视频播放
  "expo-file-system": "~16.x",       // 文件系统
  "expo-location": "~16.x",          // 位置服务
  "expo-document-picker": "~11.x"    // 文件选择
}
```

**上传流程**:
```
用户选择媒体
    ↓
本地压缩/处理
    ↓
上传到OSS/服务器
    ↓
获取URL
    ↓
通过OpenIM发送
```

### Phase 5: 表情选择器 🚧

**文件**: `components/EmojiPicker.tsx`

**功能**:
- 表情分类展示
- 常用表情
- 搜索功能
- 历史记录

**表情分类**:
```
😊 笑脸  ❤️ 爱心  👍 手势  🎉 庆祝
🐶 动物  🍎 食物  ⚽ 运动  🎨 物品
```

### Phase 6: 打赏集成 🚧

**文件**: `components/GiftSelector.tsx`

**功能**:
- 礼物列表展示
- 礼物选择
- 数量选择
- 余额显示
- 发送确认

**流程**:
```
点击打赏按钮
    ↓
弹出礼物选择器
    ↓
选择礼物和数量
    ↓
确认发送
    ↓
① 调用giftApi.sendGift()
② 发送自定义消息到聊天
    ↓
聊天中显示打赏消息
```

---

## 🔧 技术细节

### 消息类型定义

```typescript
enum MessageContentType {
    TEXT = 101,           // 文字
    IMAGE = 102,          // 图片
    VOICE = 103,          // 语音
    VIDEO = 104,          // 视频
    FILE = 105,           // 文件
    LOCATION = 106,       // 位置
    CUSTOM = 110,         // 自定义（表情、打赏等）
    // ... 更多类型
}

interface CustomMessageData {
    type: 'EMOJI' | 'GIFT' | 'GREETING';
    data: {
        // 表情
        emoji?: string;
        // 礼物
        giftId?: string;
        giftName?: string;
        giftEmoji?: string;
        price?: number;
        quantity?: number;
        // 其他
        [key: string]: any;
    };
}
```

### 媒体上传服务

```typescript
// services/upload.ts
export class UploadService {
    // 上传图片
    async uploadImage(localUri: string): Promise<{
        url: string;
        thumbnail: string;
        width: number;
        height: number;
    }>;

    // 上传语音
    async uploadVoice(localUri: string): Promise<{
        url: string;
        duration: number;
    }>;

    // 上传视频
    async uploadVideo(localUri: string): Promise<{
        url: string;
        thumbnail: string;
        duration: number;
        width: number;
        height: number;
    }>;

    // 上传文件
    async uploadFile(localUri: string): Promise<{
        url: string;
        fileName: string;
        fileSize: number;
        fileType: string;
    }>;
}
```

### 权限管理

```typescript
// utils/permissions.ts
export class PermissionManager {
    // 检查相机权限
    async checkCameraPermission(): Promise<boolean>;
    
    // 检查相册权限
    async checkMediaLibraryPermission(): Promise<boolean>;
    
    // 检查麦克风权限
    async checkAudioPermission(): Promise<boolean>;
    
    // 检查位置权限
    async checkLocationPermission(): Promise<boolean>;
    
    // 请求权限
    async requestPermission(type: PermissionType): Promise<boolean>;
}
```

---

## 📊 实施优先级

### 高优先级 ⚠️ (核心功能)

1. **图片消息** - 最常用
   - 相册选择
   - 拍照
   - 图片预览
   - 点击查看大图

2. **表情消息** - 提升体验
   - 表情选择器
   - 常用表情
   - 大表情显示

3. **打赏集成** - 商业价值
   - 聊天内打赏
   - 打赏消息显示
   - 打赏记录

### 中优先级 🟡

4. **语音消息** - 便捷沟通
   - 语音录制
   - 语音播放
   - 播放进度

5. **视频消息** - 丰富内容
   - 视频录制
   - 视频发送
   - 视频播放

### 低优先级 🟢

6. **位置消息** - 场景特定
   - 地图选择
   - 位置发送
   - 地图预览

7. **文件消息** - 特定需求
   - 文件选择
   - 文件下载
   - 文件预览

---

## 🎨 UI/UX设计规范

### 消息气泡设计

**自己发送的消息** (右侧):
```scss
背景色: theme.colors.primary
文字色: #FFFFFF
位置: flex-end (右对齐)
最大宽度: 70%
```

**对方发送的消息** (左侧):
```scss
背景色: theme.colors.surface
文字色: theme.colors.textPrimary
位置: flex-start (左对齐)
最大宽度: 70%
```

### 特殊消息样式

**图片消息**:
- 圆角: 12px
- 最大宽度: 200px
- 点击放大

**语音消息**:
- 播放按钮
- 时长显示
- 播放动画

**打赏消息**:
- 渐变背景
- 礼物emoji大号显示
- 金额高亮

### 交互反馈

- ✅ 发送中状态（loading）
- ✅ 发送成功（checkmark）
- ✅ 发送失败（exclamation + 重试）
- ✅ 长按菜单（复制/转发/删除）
- ✅ 下拉加载更多

---

## 🔐 安全考虑

### 媒体验证

```typescript
// 验证图片
- 文件大小: < 10MB
- 文件类型: jpg, png, gif, webp
- 尺寸限制: < 4096x4096

// 验证语音
- 文件大小: < 5MB
- 时长限制: < 60秒
- 格式: aac, mp3

// 验证视频
- 文件大小: < 100MB
- 时长限制: < 180秒
- 格式: mp4, mov

// 验证文件
- 文件大小: < 20MB
- 允许的类型: pdf, doc, docx, xls, xlsx, ppt, pptx
```

### 内容审核

```typescript
// 敏感词过滤
- 文字消息过滤
- 图片OCR识别

// 违规检测
- 图片内容检测
- 语音转文字检测
```

---

## 📦 依赖安装

```bash
# 图片和媒体
npx expo install expo-image-picker
npx expo install expo-media-library
npx expo install expo-camera

# 音视频
npx expo install expo-av

# 文件系统
npx expo install expo-file-system
npx expo install expo-document-picker

# 位置服务
npx expo install expo-location

# 地图（如需要）
npx expo install react-native-maps
```

---

## 📝 代码示例

### 发送图片消息

```typescript
import * as ImagePicker from 'expo-image-picker';
import { UploadService } from '@/services/upload';

const handleSendImage = async () => {
    // 1. 选择图片
    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
    });

    if (result.canceled) return;

    // 2. 上传图片
    const uploadResult = await UploadService.uploadImage(result.assets[0].uri);

    // 3. 发送消息
    await OpenIMService.sendImageMessage(userID, uploadResult.url);
};
```

### 发送语音消息

```typescript
import { Audio } from 'expo-av';

const handleSendVoice = async () => {
    // 1. 录制语音
    const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
    );
    
    // ... 录制过程 ...
    
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();

    // 2. 上传语音
    const uploadResult = await UploadService.uploadVoice(uri);

    // 3. 发送消息
    await OpenIMService.sendVoiceMessage(
        userID, 
        uploadResult.url, 
        uploadResult.duration
    );
};
```

### 发送打赏消息

```typescript
const handleSendGift = async (gift: Gift, quantity: number) => {
    // 1. 调用打赏API
    await giftApi.sendGift({
        giftId: gift.id,
        receiverId: userID,
        quantity,
        message: `送了${quantity}个${gift.name}`
    });

    // 2. 发送自定义消息到聊天
    await OpenIMService.sendCustomMessage(userID, {
        type: 'GIFT',
        data: {
            giftId: gift.id,
            giftName: gift.name,
            giftEmoji: gift.emoji,
            price: gift.price,
            quantity,
        }
    });
};
```

---

## 🎯 最终目标

创建一个**功能完善、体验流畅、安全可靠**的社交聊天系统，支持：

✅ 8种消息类型  
✅ 流畅的媒体选择和上传  
✅ 优雅的消息展示  
✅ 完整的交互反馈  
✅ 安全的内容验证  
✅ 商业化打赏集成  

---

## 📊 预估工作量

| 功能模块 | 预估时间 | 优先级 |
|---------|---------|--------|
| 图片消息 | 1-2天 | ⚠️ 高 |
| 表情选择器 | 0.5-1天 | ⚠️ 高 |
| 打赏集成 | 0.5-1天 | ⚠️ 高 |
| 语音消息 | 1-2天 | 🟡 中 |
| 视频消息 | 1-2天 | 🟡 中 |
| 位置消息 | 0.5-1天 | 🟢 低 |
| 文件消息 | 0.5-1天 | 🟢 低 |
| **总计** | **5-10天** | - |

---

**准备好开始实施了！** 🚀

建议按优先级逐步实现，先完成高优先级的图片、表情和打赏功能。

# 🏗️ 聊天功能架构设计

## 📐 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                     ChatScreen (聊天界面)                    │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              MessageList (消息列表)                   │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐ │  │
│  │  │MessageBubble │  │MessageBubble │  │MessageBubble│ │  │
│  │  │   (文字)     │  │   (语音)     │  │   (视频)   │ │  │
│  │  └──────────────┘  └──────────────┘  └────────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              MessageInput (输入框)                    │  │
│  │  ┌─────┐  ┌──────────────┐  ┌──────┐  ┌──────────┐ │  │
│  │  │ [+] │  │   输入框     │  │ 发送 │  │ 功能面板 │ │  │
│  │  └─────┘  └──────────────┘  └──────┘  └──────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           功能选择组件 (展开时显示)                   │  │
│  │  🖼️ 📷 🎤 📹 📍 📎 😊 🎁                            │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │      功能组件 (模态框/弹出)           │
        ├───────────────────────────────────────┤
        │ VoiceRecorder    (语音录制)          │
        │ VideoRecorder    (视频录制)          │
        │ LocationPicker   (位置选择)          │
        │ FilePicker       (文件选择)          │
        │ GreetingDialog   (打赏选择)          │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │      服务层 (业务逻辑)                │
        ├───────────────────────────────────────┤
        │ UploadService    (文件上传)          │
        │ OpenIMService    (消息发送)          │
        │ GiftApi          (打赏API)           │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │      后端服务                         │
        ├───────────────────────────────────────┤
        │ /api/upload/*    (上传端点)          │
        │ /api/gifts/*     (打赏端点)          │
        │ OpenIM SDK       (消息服务)          │
        └───────────────────────────────────────┘
```

---

## 🔄 消息发送流程

### 1. 文字消息流程

```
用户输入文字
    ↓
点击发送按钮
    ↓
MessageInput.handleSendText()
    ↓
ChatScreen.handleSendText()
    ↓
OpenIMService.sendTextMessage()
    ↓
OpenIM SDK
    ↓
消息发送成功
    ↓
更新本地消息列表
    ↓
MessageBubble 渲染
```

### 2. 语音消息流程

```
用户点击语音按钮
    ↓
VoiceRecorder 显示
    ↓
用户按住录音
    ↓
显示时长和波形动画
    ↓
用户松开选择发送
    ↓
VoiceRecorder.handleSend()
    ↓
UploadService.uploadVoice()
    ↓
上传到服务器
    ↓
获取音频URL
    ↓
ChatScreen.handleSendVoice()
    ↓
OpenIMService.sendCustomMessage()
    ↓
OpenIM SDK
    ↓
消息发送成功
    ↓
MessageBubble 渲染 VoicePlayer
```

### 3. 视频消息流程

```
用户点击视频按钮
    ↓
VideoRecorder 弹出选项
    ↓
用户选择（录制/选择）
    ↓
视频处理中...
    ↓
UploadService.uploadVideo()
    ↓
生成缩略图
    ↓
上传视频和缩略图
    ↓
获取URL
    ↓
ChatScreen.handleSendVideo()
    ↓
OpenIMService.sendCustomMessage()
    ↓
消息发送成功
    ↓
MessageBubble 渲染视频缩略图
```

### 4. 位置消息流程

```
用户点击位置按钮
    ↓
LocationPicker 弹出
    ↓
用户点击"获取当前位置"
    ↓
请求位置权限
    ↓
获取GPS坐标
    ↓
反向地理编码（获取地址）
    ↓
用户可编辑描述
    ↓
点击发送
    ↓
ChatScreen.handleSendLocation()
    ↓
OpenIMService.sendCustomMessage()
    ↓
消息发送成功
    ↓
MessageBubble 渲染位置信息
```

### 5. 文件消息流程

```
用户点击文件按钮
    ↓
FilePicker 弹出
    ↓
用户选择文件
    ↓
验证文件类型
    ↓
验证文件大小
    ↓
UploadService.uploadFile()
    ↓
上传到服务器
    ↓
获取文件URL
    ↓
ChatScreen.handleSendFile()
    ↓
OpenIMService.sendCustomMessage()
    ↓
消息发送成功
    ↓
MessageBubble 渲染文件信息
```

---

## 📦 组件结构

### VoiceRecorder 组件

```typescript
VoiceRecorder
├── State
│   ├── isRecording (boolean)
│   ├── recordingTime (number)
│   ├── recordingUri (string)
│   └── isSending (boolean)
├── Methods
│   ├── initializeAudio()
│   ├── startRecording()
│   ├── stopRecording()
│   ├── handleCancel()
│   └── handleSend()
├── UI (录音中)
│   ├── 波形动画
│   ├── 时长显示
│   └── 取消按钮
└── UI (待发送)
    ├── 时长显示
    ├── 重新录制按钮
    └── 发送按钮
```

### VideoRecorder 组件

```typescript
VideoRecorder
├── State
│   ├── showOptions (boolean)
│   └── isProcessing (boolean)
├── Methods
│   ├── handleRecordVideo()
│   └── handleSelectVideo()
└── UI
    ├── 选项对话框
    │   ├── 录制视频选项
    │   ├── 从相册选择选项
    │   └── 取消按钮
    └── 处理中指示
```

### LocationPicker 组件

```typescript
LocationPicker
├── State
│   ├── showModal (boolean)
│   ├── isLoading (boolean)
│   ├── currentLocation (LocationData)
│   ├── description (string)
│   └── isSending (boolean)
├── Methods
│   ├── handleGetCurrentLocation()
│   ├── handleSendLocation()
│   └── handleCancel()
└── UI
    ├── 获取位置按钮
    ├── 位置信息显示
    ├── 位置描述输入
    ├── 位置预览
    └── 操作按钮
```

### FilePicker 组件

```typescript
FilePicker
├── State
│   ├── showModal (boolean)
│   └── isProcessing (boolean)
├── Methods
│   ├── handlePickFile()
│   ├── formatFileSize()
│   └── getFileTypeDescription()
└── UI
    ├── 文件选择对话框
    ├── 文件要求说明
    └── 处理中指示
```

---

## 🎯 MessageBubble 消息类型处理

```typescript
MessageBubble
├── renderContent()
│   ├── contentType === 110 (自定义消息)
│   │   └── renderCustomMessage()
│   │       ├── EMOJI (表情)
│   │       └── GIFT (打赏)
│   ├── contentType === 102 (图片)
│   │   └── renderImageMessage()
│   ├── contentType === 103 (语音)
│   │   └── renderVoiceMessage()
│   │       └── VoicePlayer 组件
│   ├── contentType === 104 (视频)
│   │   └── renderVideoMessage()
│   │       ├── 视频缩略图
│   │       ├── 播放按钮
│   │       └── 时长显示
│   ├── contentType === 106 (位置)
│   │   └── renderLocationMessage()
│   │       ├── 位置图标
│   │       ├── 地址描述
│   │       └── 坐标显示
│   ├── contentType === 105 (文件)
│   │   └── renderFileMessage()
│   │       ├── 文件图标
│   │       ├── 文件名
│   │       ├── 文件大小
│   │       └── 下载按钮
│   └── 默认 (文字)
│       └── 文字显示
└── 样式应用
    ├── 消息方向 (左/右)
    ├── 背景颜色
    ├── 文字颜色
    └── 时间戳
```

---

## 🔗 服务层架构

### UploadService

```typescript
UploadService
├── pickImage()           // 选择图片
├── takePhoto()           // 拍照
├── uploadImage()         // 上传图片（多尺寸）
├── uploadVoice()         // 上传语音
├── uploadVideo()         // 上传视频
├── uploadFile()          // 上传文件
├── compressImage()       // 压缩图片
├── generateImageSizes()  // 生成多尺寸
└── getFileType()         // 获取文件类型
```

### OpenIMService

```typescript
OpenIMService
├── sendTextMessage()     // 发送文字
├── sendCustomMessage()   // 发送自定义消息
├── sendImageMessage()    // 发送图片
├── sendEmojiMessage()    // 发送表情
├── sendGreeting()        // 发送打招呼
├── getHistoryMessages()  // 获取历史消息
└── getCurrentUserID()    // 获取当前用户ID
```

### GiftApi

```typescript
GiftApi
├── getGiftList()         // 获取礼物列表
├── sendGift()            // 发送礼物
├── getHistory()          // 获取打赏历史
└── getBalance()          // 获取余额
```

---

## 🔐 权限管理

### 权限流程

```
┌─────────────────────────────────────┐
│      功能使用                       │
├─────────────────────────────────────┤
│ 语音 → 麦克风权限                   │
│ 视频 → 相机 + 相册权限              │
│ 位置 → 位置权限                     │
│ 文件 → 存储权限                     │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│      权限检查                       │
├─────────────────────────────────────┤
│ 已授予 → 继续使用                   │
│ 未授予 → 请求权限                   │
│ 被拒绝 → 显示提示                   │
└─────────────────────────────────────┘
```

### 权限请求代码

```typescript
// 音频权限
await Audio.requestPermissionsAsync();

// 相机权限
const { status } = await ImagePicker.requestCameraPermissionsAsync();

// 相册权限
const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

// 位置权限
const { status } = await Location.requestForegroundPermissionsAsync();
```

---

## 📊 数据流

### 消息数据结构

```typescript
// 语音消息数据
{
  type: 'VOICE',
  url: 'https://oss.example.com/voice/xxx.aac',
  duration: 30,
  timestamp: 1234567890
}

// 视频消息数据
{
  type: 'VIDEO',
  url: 'https://oss.example.com/video/xxx.mp4',
  thumbnail: 'https://oss.example.com/video/xxx_thumb.jpg',
  duration: 60,
  width: 1920,
  height: 1080,
  timestamp: 1234567890
}

// 位置消息数据
{
  type: 'LOCATION',
  latitude: 39.9042,
  longitude: 116.4074,
  description: '北京市朝阳区',
  timestamp: 1234567890
}

// 文件消息数据
{
  type: 'FILE',
  url: 'https://oss.example.com/files/xxx.pdf',
  fileName: 'document.pdf',
  fileSize: 2048000,
  fileType: 'pdf',
  timestamp: 1234567890
}
```

---

## 🚀 性能优化

### 1. 异步处理

```typescript
// 不阻塞UI
setIsUploading(true);
await UploadService.uploadFile(...);
setIsUploading(false);
```

### 2. 进度跟踪

```typescript
// 实时显示上传进度
onUploadProgress: (progress) => {
  setUploadProgress(progress.percentage);
}
```

### 3. 内存管理

```typescript
// 及时清理资源
useEffect(() => {
  return () => {
    // 清理音频
    soundRef.current?.unloadAsync();
    // 清理计时器
    clearInterval(timerRef.current);
  };
}, []);
```

### 4. 缓存策略

```typescript
// 缓存礼物列表
const [gifts, setGifts] = useState<Gift[]>([]);
useEffect(() => {
  if (visible && gifts.length === 0) {
    loadGifts();
  }
}, [visible]);
```

---

## 🎨 样式系统

### 主题集成

```typescript
const theme = useTheme();

// 使用主题颜色
backgroundColor: theme.colors.primary
color: theme.colors.textPrimary
borderColor: theme.colors.border
```

### 响应式设计

```typescript
// 适配不同屏幕
maxWidth: '75%'  // 消息气泡宽度
width: 200       // 图片宽度
minWidth: 200    // 最小宽度
```

---

## 🔄 状态管理

### ChatScreen 状态

```typescript
// 上传状态
const [isUploading, setIsUploading] = useState(false);
const [uploadProgress, setUploadProgress] = useState(0);

// 组件显示状态
const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
const [showVideoRecorder, setShowVideoRecorder] = useState(false);
const [showLocationPicker, setShowLocationPicker] = useState(false);
const [showFilePicker, setShowFilePicker] = useState(false);

// 消息状态
const { messages, loading, sending, sendMessage } = useChat(userID);
```

---

## 📚 代码复用

### 共享的处理逻辑

```typescript
// 格式化时间
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// 格式化文件大小
const formatFileSize = (bytes: number) => {
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

// 错误处理
const handleError = (error: any) => {
  console.error(error);
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  Alert.alert('错误', error.message);
};
```

---

## 🎯 扩展点

### 未来可以扩展的功能

```
1. 消息编辑
   └── 支持编辑已发送的消息

2. 消息撤回
   └── 支持撤回已发送的消息

3. 消息转发
   └── 支持转发消息到其他聊天

4. 消息收藏
   └── 支持收藏重要消息

5. 消息搜索
   └── 支持搜索历史消息

6. 消息加密
   └── 支持端到端加密

7. 群组聊天
   └── 支持多人聊天

8. 语音/视频通话
   └── 支持实时通话
```

---

**🏗️ 架构设计完成！**

所有组件都遵循单一职责原则，易于维护和扩展。

# 🚀 聊天功能快速开始指南

## 📱 功能概览

Spirit Radar现在支持**8种完整的消息类型**：

| 功能 | 图标 | 状态 | 说明 |
|------|------|------|------|
| 文字消息 | 📝 | ✅ 可用 | 基础文本聊天 |
| 图片消息 | 🖼️ | ✅ 可用 | 相册/拍照分享 |
| 表情消息 | 😊 | ✅ 可用 | 30+表情选择 |
| 语音消息 | 🎤 | ✅ 可用 | 录音和播放 |
| 视频消息 | 📹 | ✅ 可用 | 录制和播放 |
| 位置消息 | 📍 | ✅ 可用 | GPS分享 |
| 文件消息 | 📎 | ✅ 可用 | 文档传输 |
| 打赏消息 | 🎁 | ✅ 可用 | 礼物赠送 |

---

## 🎯 核心文件

### 新增组件
```
apps/mobile/src/components/
├── VoiceRecorder.tsx      (350行) - 语音录制
├── VideoRecorder.tsx      (280行) - 视频录制
├── LocationPicker.tsx     (380行) - 位置选择
└── FilePicker.tsx         (320行) - 文件选择
```

### 更新的文件
```
apps/mobile/src/
├── components/MessageBubble.tsx  (447行) - 消息显示
└── screens/ChatScreen.tsx        (532行) - 聊天界面
```

---

## 💡 使用方式

### 1. 发送语音消息

**用户操作**:
```
1. 打开聊天界面
2. 点击 [+] 展开功能面板
3. 点击 🎤 语音按钮
4. 按住录音（显示时长）
5. 松开选择"发送"或"重新录制"
6. 语音消息发送成功
```

**代码集成**:
```typescript
// 在MessageInput中自动处理
<MessageInput onSendVoice={async () => setShowVoiceRecorder(true)} />

// VoiceRecorder自动处理上传和发送
<VoiceRecorder
  onRecordingComplete={async (audioUri, duration) => {
    await handleSendVoice(audioUri, duration);
  }}
/>
```

### 2. 发送视频消息

**用户操作**:
```
1. 打开聊天界面
2. 点击 [+] 展开功能面板
3. 点击 📹 视频按钮
4. 选择"录制视频"或"从相册选择"
5. 视频处理中...
6. 视频消息发送成功
```

**限制**:
- 最长3分钟
- 最大100MB
- 支持MP4/MOV格式

### 3. 发送位置消息

**用户操作**:
```
1. 打开聊天界面
2. 点击 [+] 展开功能面板
3. 点击 📍 位置按钮
4. 点击"获取当前位置"
5. 可选：编辑位置描述
6. 点击"发送"
```

**功能**:
- 自动获取GPS坐标
- 自动反向地理编码（获取地址）
- 支持手动编辑描述

### 4. 发送文件消息

**用户操作**:
```
1. 打开聊天界面
2. 点击 [+] 展开功能面板
3. 点击 📎 文件按钮
4. 选择文件
5. 文件处理中...
6. 文件消息发送成功
```

**支持的文件类型**:
- 📄 PDF
- 📝 Word (.doc, .docx)
- 📊 Excel (.xls, .xlsx)
- 🎨 PowerPoint (.ppt, .pptx)
- 📄 文本 (.txt)
- 📦 压缩 (.zip)

**限制**:
- 最大50MB

---

## 🔧 技术细节

### 权限要求

```typescript
// 语音
- 麦克风权限 (RECORD_AUDIO)

// 视频
- 相机权限 (CAMERA)
- 相册权限 (MEDIA_LIBRARY)

// 位置
- 位置权限 (LOCATION)

// 文件
- 存储权限 (READ_EXTERNAL_STORAGE)
```

### 上传流程

```
选择文件 → 验证 → 压缩/处理 → 上传 → 发送消息
  ↓        ↓       ↓         ↓      ↓
大小检查  类型检查  图片多尺寸  显示进度  OpenIM
```

### 消息格式

```typescript
// 语音消息
{
  type: 'VOICE',
  url: 'https://...',
  duration: 30  // 秒
}

// 视频消息
{
  type: 'VIDEO',
  url: 'https://...',
  thumbnail: 'https://...',
  duration: 60,
  width: 1920,
  height: 1080
}

// 位置消息
{
  type: 'LOCATION',
  latitude: 39.9042,
  longitude: 116.4074,
  description: '北京市朝阳区'
}

// 文件消息
{
  type: 'FILE',
  url: 'https://...',
  fileName: 'document.pdf',
  fileSize: 2048000,
  fileType: 'pdf'
}
```

---

## 📊 性能指标

| 指标 | 值 | 说明 |
|------|-----|------|
| 语音最长 | 60秒 | 建议30秒以内 |
| 视频最长 | 3分钟 | 180秒 |
| 视频最大 | 100MB | 自动压缩 |
| 文件最大 | 50MB | 支持多种格式 |
| 图片最大 | 10MB | 自动生成多尺寸 |
| 上传超时 | 2分钟 | 可配置 |

---

## 🐛 常见问题

### Q: 语音录制失败？
**A**: 检查麦克风权限是否已授予
```typescript
// 自动请求权限
await Audio.requestPermissionsAsync();
```

### Q: 视频上传很慢？
**A**: 这是正常的，大文件需要时间。可以：
- 选择较短的视频
- 使用WiFi网络
- 检查网络连接

### Q: 位置显示不准确？
**A**: 这取决于GPS精度。可以：
- 在室外使用
- 等待GPS定位稳定
- 手动编辑位置描述

### Q: 文件类型不支持？
**A**: 目前支持的类型：
- PDF, Word, Excel, PowerPoint, 文本, 压缩
- 如需添加其他类型，联系开发团队

---

## 🎨 UI/UX 特性

### 消息气泡设计

**自己的消息** (右侧):
- 背景色：主题色
- 文字色：白色
- 位置：右对齐

**对方的消息** (左侧):
- 背景色：表面色
- 文字色：主文字色
- 位置：左对齐

### 交互反馈

```
✅ 触觉反馈 (Haptics)
   - 轻击：Light
   - 中等：Medium
   - 成功：Success
   - 错误：Error

✅ 视觉反馈
   - 加载动画
   - 进度条
   - 成功提示
   - 错误提示

✅ 音频反馈
   - 消息通知音
   - 上传完成音
```

---

## 🚀 部署检查清单

在部署前，确保：

- [ ] 所有权限已在 `app.json` 中配置
- [ ] 依赖库已安装：
  ```bash
  npm install expo-av expo-image-picker expo-location expo-document-picker
  ```
- [ ] 环境变量已配置
- [ ] API端点已配置
- [ ] 测试所有8种消息类型
- [ ] 测试权限请求流程
- [ ] 测试网络异常处理
- [ ] 测试大文件上传

---

## 📞 支持

### 常见错误代码

| 错误 | 原因 | 解决方案 |
|------|------|---------|
| `PERMISSION_DENIED` | 权限被拒 | 请求用户授予权限 |
| `FILE_TOO_LARGE` | 文件过大 | 选择更小的文件 |
| `UNSUPPORTED_TYPE` | 文件类型不支持 | 选择支持的文件类型 |
| `UPLOAD_TIMEOUT` | 上传超时 | 检查网络连接 |
| `INVALID_LOCATION` | 位置获取失败 | 在室外使用，等待GPS定位 |

---

## 📚 相关文档

- 📖 [完整实施文档](./CHAT_FEATURES_COMPLETE.md)
- 📖 [聊天功能扩展计划](./CHAT_FEATURES_EXTENSION_PLAN.md)
- 📖 [前端开发指南](./FRONTEND_DEVELOPMENT_GUIDE.md)
- 📖 [UI/UX设计规范](./FRONTEND_UI_UX_DESIGN.md)

---

**🎉 现在开始使用Spirit Radar的完整聊天功能吧！**

所有功能已准备就绪，可以立即投入使用。祝你使用愉快！ 🚀

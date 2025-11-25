# 🚀 上线准备指南 / Release Preparation Guide

**文档日期**: 2025年11月26日  
**目标**: 准备 iOS 和 Android 应用上线

---

## 📋 上线清单

### 1. 代码准备 (Code Preparation)

- [ ] 代码审查完成
- [ ] 所有 TODO 和 FIXME 已处理
- [ ] 调试代码已移除
- [ ] 控制台日志已清理
- [ ] 性能优化完成
- [ ] 测试覆盖率 >= 70%

### 2. 版本管理 (Version Management)

- [ ] 更新 `package.json` 版本号
- [ ] 更新 `app.json` 版本号
- [ ] 更新 `build.gradle` 版本号 (Android)
- [ ] 更新 `Info.plist` 版本号 (iOS)
- [ ] 创建 Git 标签

### 3. 配置检查 (Configuration Check)

- [ ] 环境变量配置正确
- [ ] API 端点指向生产环境
- [ ] 日志级别设置为 INFO
- [ ] 错误追踪已配置
- [ ] 分析工具已集成

### 4. 安全检查 (Security Check)

- [ ] 移除硬编码的密钥
- [ ] 启用 HTTPS
- [ ] 配置 SSL 证书
- [ ] 实现 API 签名
- [ ] 启用代码混淆

### 5. 性能检查 (Performance Check)

- [ ] 应用启动时间 < 3s
- [ ] 内存占用 < 150MB
- [ ] 列表滚动帧率 >= 60fps
- [ ] 包体积 < 50MB
- [ ] 网络请求优化完成

### 6. 测试检查 (Testing Check)

- [ ] 单元测试通过率 100%
- [ ] 集成测试通过率 100%
- [ ] 关键功能已测试
- [ ] 边界情况已测试
- [ ] 错误处理已测试

### 7. 文档准备 (Documentation)

- [ ] 用户指南已准备
- [ ] 隐私政策已准备
- [ ] 服务条款已准备
- [ ] 更新日志已准备
- [ ] 技术文档已完成

---

## 🔧 iOS 打包流程

### 1. 准备工作

```bash
# 安装 CocoaPods 依赖
cd ios
pod install
cd ..
```

### 2. 配置签名

```bash
# 在 Xcode 中配置
# 1. 打开 ios/spiritRadar.xcworkspace
# 2. 选择 Target
# 3. 配置 Signing & Capabilities
# 4. 选择开发团队
# 5. 配置 Bundle Identifier
```

### 3. 构建 Archive

```bash
# 使用 Xcode 构建
xcode-select --install

# 或使用命令行
xcodebuild archive \
  -workspace ios/spiritRadar.xcworkspace \
  -scheme spiritRadar \
  -configuration Release \
  -archivePath ./build/spiritRadar.xcarchive
```

### 4. 导出 IPA

```bash
# 使用 Xcode 导出
# 或使用命令行
xcodebuild -exportArchive \
  -archivePath ./build/spiritRadar.xcarchive \
  -exportOptionsPlist ./ios/ExportOptions.plist \
  -exportPath ./build/ipa
```

### 5. 上传到 App Store

```bash
# 使用 Transporter
# 1. 打开 Transporter
# 2. 选择 IPA 文件
# 3. 上传到 App Store Connect
```

---

## 🤖 Android 打包流程

### 1. 准备工作

```bash
# 生成签名密钥
keytool -genkey -v -keystore release.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias release-key
```

### 2. 配置签名

```gradle
// android/app/build.gradle
android {
    signingConfigs {
        release {
            storeFile file('release.keystore')
            storePassword 'your-store-password'
            keyAlias 'release-key'
            keyPassword 'your-key-password'
        }
    }
    
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
```

### 3. 构建 APK

```bash
# 构建 APK
cd android
./gradlew assembleRelease
cd ..

# APK 位置: android/app/build/outputs/apk/release/app-release.apk
```

### 4. 构建 AAB (推荐)

```bash
# 构建 AAB (Android App Bundle)
cd android
./gradlew bundleRelease
cd ..

# AAB 位置: android/app/build/outputs/bundle/release/app-release.aab
```

### 5. 上传到 Google Play

```bash
# 使用 Google Play Console
# 1. 打开 Google Play Console
# 2. 选择应用
# 3. 上传 AAB 文件
# 4. 填写发布信息
# 5. 提交审核
```

---

## 📱 应用商店提交

### App Store Connect (iOS)

#### 1. 创建应用

```
1. 打开 App Store Connect
2. 点击 "我的应用"
3. 点击 "+"
4. 选择 "新建应用"
5. 填写应用信息
```

#### 2. 填写应用信息

- **应用名称**: Spirit Radar
- **主要语言**: 中文 (简体)
- **包 ID**: com.spiritradar.app
- **SKU**: spiritradargem3
- **用户访问权限**: 是

#### 3. 填写应用描述

- **简介**: 社交雷达应用
- **关键词**: 社交, 雷达, 地图, 聊天
- **支持 URL**: https://spiritradargem3.com/support
- **隐私政策 URL**: https://spiritradargem3.com/privacy

#### 4. 设置价格和发行

- **价格**: 免费
- **发行地区**: 全球
- **首次发行日期**: 选择日期

### Google Play Console (Android)

#### 1. 创建应用

```
1. 打开 Google Play Console
2. 点击 "创建应用"
3. 填写应用名称
4. 选择应用类别
```

#### 2. 填写应用信息

- **应用名称**: Spirit Radar
- **简短描述**: 社交雷达应用
- **完整描述**: 详细描述应用功能
- **应用类别**: 社交
- **内容分级**: 自评

#### 3. 上传图片和视频

- **应用图标**: 512x512 PNG
- **功能图片**: 1024x500 PNG (最多 8 张)
- **截图**: 1080x1920 PNG (最多 8 张)
- **预告视频**: MP4 (可选)

#### 4. 设置价格和发行

- **价格**: 免费
- **发行国家**: 全球
- **内容分级**: 自评

---

## 🔄 灰度发布 (Gradual Rollout)

### 1. 阶段性发布

```
阶段 1: 内测 (1-2 天)
- 发布给 1% 的用户
- 监控崩溃率和错误
- 收集用户反馈

阶段 2: 小范围测试 (2-3 天)
- 发布给 5% 的用户
- 监控性能指标
- 验证功能完整性

阶段 3: 中等范围测试 (3-5 天)
- 发布给 25% 的用户
- 监控用户反馈
- 检查兼容性问题

阶段 4: 全量发布 (1 天)
- 发布给 100% 的用户
- 持续监控
- 准备回滚方案
```

### 2. 监控指标

```
关键指标:
- 崩溃率 < 0.1%
- ANR 率 < 0.05%
- 平均评分 >= 4.0
- 安装成功率 > 99%
```

### 3. 回滚方案

```
如果出现严重问题:
1. 立即停止发布
2. 回滚到上一个版本
3. 分析问题原因
4. 修复后重新发布
```

---

## 📊 发布后监控

### 1. 关键指标

```
性能指标:
- 应用启动时间
- 内存占用
- 电池消耗
- 网络流量

用户指标:
- 日活用户 (DAU)
- 月活用户 (MAU)
- 用户留存率
- 用户评分
```

### 2. 错误监控

```
监控内容:
- 崩溃日志
- 错误堆栈
- 用户行为
- 性能瓶颈
```

### 3. 用户反馈

```
收集渠道:
- App Store 评论
- Google Play 评论
- 应用内反馈
- 社交媒体
```

---

## 🎯 发布检查清单

### 发布前 24 小时

- [ ] 最后一次代码审查
- [ ] 最后一次测试
- [ ] 备份所有文件
- [ ] 准备回滚方案
- [ ] 通知团队成员

### 发布时

- [ ] 监控发布进度
- [ ] 检查错误日志
- [ ] 监控用户反馈
- [ ] 准备应急方案

### 发布后 24 小时

- [ ] 监控关键指标
- [ ] 收集用户反馈
- [ ] 检查崩溃率
- [ ] 验证功能完整性

---

## 📝 版本号管理

### 版本号格式

```
主版本.次版本.修订版本
例: 1.0.0

- 主版本: 重大功能更新
- 次版本: 新增功能
- 修订版本: Bug 修复
```

### 更新版本号

```bash
# 更新 package.json
npm version patch    # 修订版本
npm version minor    # 次版本
npm version major    # 主版本

# 创建 Git 标签
git tag v1.0.0
git push origin v1.0.0
```

---

## 🎊 总结

通过遵循本指南，我们可以：
- ✅ 确保应用质量
- ✅ 顺利上线发布
- ✅ 快速响应问题
- ✅ 持续改进应用

**下一步**: 按照清单逐项完成上线准备工作。

---

**文档版本**: 1.0  
**最后更新**: 2025年11月26日

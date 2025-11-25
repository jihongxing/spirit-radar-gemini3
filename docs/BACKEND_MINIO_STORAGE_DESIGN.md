# 📦 后端MinIO资源存储设计方案

## 🎯 设计目标

基于MinIO对象存储，设计合理的文件保存路径结构，满足：
1. 文件易于管理和查找
2. 支持分类存储
3. 支持多尺寸图片
4. 便于清理和备份
5. CDN友好

---

## 🏗️ 整体架构

### Bucket结构

```
spirit-radar (主Bucket)
├─ users/          # 用户相关
├─ posts/          # 动态相关
├─ chat/           # 聊天相关
├─ gifts/          # 礼物素材
├─ system/         # 系统资源
└─ temp/           # 临时文件
```

---

## 📂 详细路径设计

### 1. 用户资源 `/users/`

**路径结构**:
```
/users/{userId}/
  ├─ avatar/                    # 头像
  │   ├─ original_xxx.jpg       # 原图
  │   ├─ large_xxx.jpg          # 大图 400x400
  │   └─ small_xxx.jpg          # 小图 100x100
  │
  ├─ cover/                     # 封面
  │   ├─ original_xxx.jpg       # 原图
  │   └─ preview_xxx.jpg        # 预览图 1200x400
  │
  └─ albums/                    # 相册
      ├─ {albumId}/
      │   ├─ original_xxx.jpg   # 原图
      │   ├─ preview_xxx.jpg    # 预览图 800x800
      │   └─ thumb_xxx.jpg      # 缩略图 200x200
      └─ ...
```

**示例**:
```
/users/user_123456/avatar/original_1732552800000.jpg
/users/user_123456/avatar/large_1732552800000.jpg
/users/user_123456/cover/original_1732552800000.jpg
/users/user_123456/albums/album_001/original_1732552800000.jpg
```

### 2. 动态资源 `/posts/`

**路径结构**:
```
/posts/{year}/{month}/{postId}/
  ├─ images/                    # 图片
  │   ├─ img_001/
  │   │   ├─ original.jpg       # 原图 (最大1920px)
  │   │   ├─ preview.jpg        # 预览图 800px
  │   │   └─ thumb.jpg          # 缩略图 200px
  │   ├─ img_002/
  │   └─ ...
  │
  ├─ videos/                    # 视频
  │   ├─ video_001/
  │   │   ├─ source.mp4         # 原视频
  │   │   ├─ compressed.mp4     # 压缩版
  │   │   └─ thumb.jpg          # 封面
  │   └─ ...
  │
  └─ audios/                    # 音频
      ├─ audio_001.aac
      └─ ...
```

**示例**:
```
/posts/2025/11/post_789/images/img_001/original.jpg
/posts/2025/11/post_789/images/img_001/preview.jpg
/posts/2025/11/post_789/videos/video_001/source.mp4
```

### 3. 聊天资源 `/chat/`

**路径结构**:
```
/chat/{year}/{month}/{conversationId}/
  ├─ images/                    # 图片
  │   ├─ {timestamp}/
  │   │   ├─ original.jpg       # 原图
  │   │   ├─ preview.jpg        # 预览图 800px
  │   │   └─ thumb.jpg          # 缩略图 200px
  │   └─ ...
  │
  ├─ voices/                    # 语音
  │   ├─ {timestamp}.aac
  │   └─ ...
  │
  ├─ videos/                    # 视频
  │   ├─ {timestamp}/
  │   │   ├─ source.mp4         # 原视频
  │   │   └─ thumb.jpg          # 封面
  │   └─ ...
  │
  └─ files/                     # 文件
      ├─ {timestamp}_{filename}
      └─ ...
```

**示例**:
```
/chat/2025/11/conv_abc123/images/1732552800000/original.jpg
/chat/2025/11/conv_abc123/images/1732552800000/preview.jpg
/chat/2025/11/conv_abc123/voices/1732552800000.aac
/chat/2025/11/conv_abc123/videos/1732552800000/source.mp4
```

### 4. 礼物素材 `/gifts/`

**路径结构**:
```
/gifts/{giftId}/
  ├─ icon/                      # 图标
  │   ├─ original.png           # 原图
  │   ├─ large.png              # 大图 200x200
  │   └─ small.png              # 小图 64x64
  │
  ├─ animation/                 # 动画
  │   ├─ lottie.json            # Lottie动画
  │   └─ sprite.png             # 精灵图
  │
  └─ preview/                   # 预览
      └─ preview.gif            # GIF预览
```

**示例**:
```
/gifts/gift_rose/icon/original.png
/gifts/gift_rose/icon/large.png
/gifts/gift_rose/animation/lottie.json
```

### 5. 系统资源 `/system/`

**路径结构**:
```
/system/
  ├─ banners/                   # 轮播图
  │   ├─ banner_001/
  │   │   ├─ desktop.jpg        # 桌面版
  │   │   ├─ mobile.jpg         # 移动版
  │   │   └─ thumb.jpg          # 缩略图
  │   └─ ...
  │
  ├─ icons/                     # 图标
  │   ├─ app_icon.png
  │   ├─ splash.png
  │   └─ ...
  │
  └─ guides/                    # 引导图
      ├─ guide_001.png
      └─ ...
```

### 6. 临时文件 `/temp/`

**路径结构**:
```
/temp/{date}/
  ├─ upload_{userId}_{timestamp}.jpg
  └─ ...
```

**清理策略**: 24小时后自动清理

---

## 🎨 命名规范

### 文件命名格式

**原则**:
- 使用小写字母和下划线
- 时间戳使用13位毫秒
- 添加尺寸前缀
- 保留原始扩展名

**格式**:
```
{size}_{timestamp}.{ext}

size: original, preview, thumb, large, small
timestamp: 1732552800000
ext: jpg, png, mp4, aac, pdf
```

**示例**:
```
original_1732552800000.jpg      # 原图
preview_1732552800000.jpg       # 预览图
thumb_1732552800000.jpg         # 缩略图
voice_1732552800000.aac         # 语音
video_1732552800000.mp4         # 视频
```

---

## 📐 图片尺寸规范

### 用户头像
- **原图**: 不限，压缩到 400x400
- **大图**: 400x400 (用于详情页)
- **小图**: 100x100 (用于列表)

### 动态图片
- **原图**: 最大1920px宽度
- **预览图**: 800x800 (用于Feed)
- **缩略图**: 200x200 (用于九宫格)

### 聊天图片
- **原图**: 最大1920px宽度
- **预览图**: 800x800 (用于聊天显示)
- **缩略图**: 200x200 (用于消息列表)

### 礼物图标
- **原图**: 不限
- **大图**: 200x200 (用于礼物面板)
- **小图**: 64x64 (用于消息气泡)

---

## 🔧 后端实现

### 1. 上传处理流程

```typescript
// 后端: apps/backend/src/services/upload.service.ts

@Injectable()
export class UploadService {
    constructor(
        private readonly minioService: MinioService,
    ) {}

    /**
     * 上传图片（单张）
     * Upload single image
     */
    async uploadImage(
        file: Express.Multer.File,
        userId: string,
        category: 'avatar' | 'post' | 'chat'
    ): Promise<string> {
        // 1. 生成路径
        const path = this.generateImagePath(userId, category);
        
        // 2. 上传到MinIO
        await this.minioService.upload(
            'spirit-radar',
            path,
            file.buffer,
            file.mimetype
        );

        // 3. 返回URL
        return `${CDN_BASE_URL}/${path}`;
    }

    /**
     * 上传聊天图片（多尺寸）
     * Upload chat image with multiple sizes
     */
    async uploadChatImage(
        originalFile: Express.Multer.File,
        previewFile: Express.Multer.File,
        thumbFile: Express.Multer.File,
        conversationId: string
    ): Promise<{
        original: string;
        preview: string;
        thumbnail: string;
    }> {
        const timestamp = Date.now();
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');

        const basePath = `chat/${year}/${month}/${conversationId}/images/${timestamp}`;

        // 并行上传三个尺寸
        const [originalUrl, previewUrl, thumbnailUrl] = await Promise.all([
            this.uploadToMinIO(`${basePath}/original.jpg`, originalFile),
            this.uploadToMinIO(`${basePath}/preview.jpg`, previewFile),
            this.uploadToMinIO(`${basePath}/thumb.jpg`, thumbFile),
        ]);

        return {
            original: originalUrl,
            preview: previewUrl,
            thumbnail: thumbnailUrl,
        };
    }

    /**
     * 生成图片路径
     * Generate image path
     */
    private generateImagePath(
        userId: string,
        category: string
    ): string {
        const timestamp = Date.now();
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');

        switch (category) {
            case 'avatar':
                return `users/${userId}/avatar/original_${timestamp}.jpg`;
            
            case 'post':
                return `posts/${year}/${month}/post_${timestamp}/images/original.jpg`;
            
            case 'chat':
                return `chat/${year}/${month}/conv_${timestamp}/images/${timestamp}/original.jpg`;
            
            default:
                return `temp/${year}${month}/upload_${timestamp}.jpg`;
        }
    }

    /**
     * 上传到MinIO
     * Upload to MinIO
     */
    private async uploadToMinIO(
        path: string,
        file: Express.Multer.File
    ): Promise<string> {
        await this.minioService.client.putObject(
            'spirit-radar',
            path,
            file.buffer,
            file.size,
            {
                'Content-Type': file.mimetype,
                'Cache-Control': 'public, max-age=31536000', // 1年缓存
            }
        );

        return `${CDN_BASE_URL}/${path}`;
    }
}
```

### 2. API路由设计

```typescript
// POST /api/upload/image
// 单张图片上传（通用）
@Post('image')
@UseInterceptors(FileInterceptor('file'))
async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { category: string }
): Promise<{ url: string }> {
    const userId = this.getCurrentUser().id;
    const url = await this.uploadService.uploadImage(
        file,
        userId,
        body.category
    );
    return { url };
}

// POST /api/upload/chat-image
// 聊天图片上传（多尺寸）
@Post('chat-image')
@UseInterceptors(FilesInterceptor('files', 3))
async uploadChatImage(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: { conversationId: string }
): Promise<{
    original: string;
    preview: string;
    thumbnail: string;
}> {
    return await this.uploadService.uploadChatImage(
        files[0], // original
        files[1], // preview
        files[2], // thumbnail
        body.conversationId
    );
}

// POST /api/upload/voice
// 语音上传
@Post('voice')
@UseInterceptors(FileInterceptor('file'))
async uploadVoice(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { conversationId: string }
): Promise<{ url: string; duration: number }> {
    // 实现语音上传逻辑
}

// POST /api/upload/video
// 视频上传
@Post('video')
@UseInterceptors(FileInterceptor('file'))
async uploadVideo(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { conversationId: string }
): Promise<{
    url: string;
    thumbnail: string;
    duration: number;
}> {
    // 实现视频上传逻辑
}
```

### 3. MinIO配置

```typescript
// apps/backend/src/config/minio.config.ts

export const minioConfig = {
    endPoint: process.env.MINIO_ENDPOINT || 'localhost',
    port: parseInt(process.env.MINIO_PORT) || 9000,
    useSSL: process.env.MINIO_USE_SSL === 'true',
    accessKey: process.env.MINIO_ACCESS_KEY,
    secretKey: process.env.MINIO_SECRET_KEY,
    bucket: 'spirit-radar',
    region: 'us-east-1',
};

// CDN基础URL
export const CDN_BASE_URL = process.env.CDN_BASE_URL || 
    `http://${minioConfig.endPoint}:${minioConfig.port}/${minioConfig.bucket}`;
```

---

## 🗄️ 数据库记录

### 文件记录表

```sql
CREATE TABLE files (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    category VARCHAR(50) NOT NULL,     -- avatar, post, chat, etc.
    type VARCHAR(50) NOT NULL,         -- image, video, voice, file
    path VARCHAR(500) NOT NULL,        -- MinIO路径
    url VARCHAR(500) NOT NULL,         -- 完整URL
    size INT NOT NULL,                 -- 文件大小(字节)
    mime_type VARCHAR(100),            -- MIME类型
    width INT,                         -- 图片宽度
    height INT,                        -- 图片高度
    duration INT,                      -- 视频/语音时长(秒)
    
    -- 关联信息
    related_type VARCHAR(50),          -- post, message, user
    related_id VARCHAR(36),            -- 关联对象ID
    
    -- 多尺寸支持
    original_url VARCHAR(500),         -- 原图URL
    preview_url VARCHAR(500),          -- 预览图URL
    thumbnail_url VARCHAR(500),        -- 缩略图URL
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,         -- 软删除
    
    INDEX idx_user_id (user_id),
    INDEX idx_category (category),
    INDEX idx_related (related_type, related_id),
    INDEX idx_created_at (created_at)
);
```

---

## 🧹 清理策略

### 1. 临时文件清理

```typescript
// 定时任务：每天凌晨2点清理24小时前的临时文件
@Cron('0 2 * * *')
async cleanTempFiles() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split('T')[0];
    
    const prefix = `temp/${dateStr}/`;
    await this.minioService.removeObjects('spirit-radar', prefix);
}
```

### 2. 删除用户数据清理

```typescript
// 用户删除账号后，标记文件为待删除
async markUserFilesForDeletion(userId: string) {
    await this.prisma.file.updateMany({
        where: { user_id: userId },
        data: { deleted_at: new Date() }
    });
}

// 定时任务：每周清理30天前软删除的文件
@Cron('0 3 * * 0')
async cleanDeletedFiles() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const files = await this.prisma.file.findMany({
        where: {
            deleted_at: { lte: thirtyDaysAgo }
        }
    });
    
    for (const file of files) {
        await this.minioService.removeObject('spirit-radar', file.path);
        await this.prisma.file.delete({ where: { id: file.id } });
    }
}
```

---

## 🚀 性能优化

### 1. CDN加速

```
MinIO (源站)
    ↓
CloudFlare/阿里云CDN
    ↓
用户访问
```

**配置**:
- 静态资源缓存：1年
- 图片自动WebP转换
- 自动压缩
- 智能路由

### 2. 预签名URL

```typescript
// 生成预签名URL（用于上传大文件）
async getPresignedUploadUrl(
    path: string,
    expiresIn: number = 3600
): Promise<string> {
    return await this.minioService.client.presignedPutObject(
        'spirit-radar',
        path,
        expiresIn
    );
}

// 生成预签名下载URL（用于私密文件）
async getPresignedDownloadUrl(
    path: string,
    expiresIn: number = 3600
): Promise<string> {
    return await this.minioService.client.presignedGetObject(
        'spirit-radar',
        path,
        expiresIn
    );
}
```

### 3. 分片上传（大文件）

```typescript
// 支持大文件分片上传
async uploadLargeFile(
    file: Express.Multer.File,
    path: string
): Promise<string> {
    const chunkSize = 5 * 1024 * 1024; // 5MB per chunk
    
    // 实现分片上传逻辑
    // ...
}
```

---

## 📊 监控和统计

### 1. 存储统计

```typescript
// 获取存储统计信息
async getStorageStats(): Promise<{
    totalSize: number;
    fileCount: number;
    byCategory: Record<string, number>;
}> {
    const stats = await this.prisma.file.aggregate({
        _sum: { size: true },
        _count: true,
        groupBy: ['category']
    });
    
    return {
        totalSize: stats._sum.size || 0,
        fileCount: stats._count,
        byCategory: stats.reduce((acc, item) => {
            acc[item.category] = item._sum.size || 0;
            return acc;
        }, {})
    };
}
```

### 2. 访问日志

```typescript
// 记录文件访问
async logFileAccess(fileId: string, userId: string) {
    await this.prisma.fileAccessLog.create({
        data: {
            file_id: fileId,
            user_id: userId,
            accessed_at: new Date()
        }
    });
}
```

---

## 🎯 最佳实践

### 1. 图片优化
- ✅ 上传前客户端压缩
- ✅ 服务端生成多尺寸
- ✅ 使用JPEG格式（有损压缩）
- ✅ 质量设置：原图85%，预览80%，缩略70%

### 2. 安全性
- ✅ 文件类型验证
- ✅ 文件大小限制
- ✅ 防止路径穿越
- ✅ 访问权限控制

### 3. 可维护性
- ✅ 统一的命名规范
- ✅ 清晰的目录结构
- ✅ 完整的日志记录
- ✅ 定期清理策略

---

## 📦 总结

### 核心优势

✅ **结构清晰** - 按用途分类存储  
✅ **易于管理** - 统一的命名规范  
✅ **性能优秀** - CDN加速 + 多尺寸  
✅ **扩展性强** - 易于添加新分类  
✅ **维护简单** - 自动清理机制  

### 存储预估

**单用户平均**:
- 头像: 2MB (原图+大图+小图)
- 封面: 1MB
- 动态图片: 100MB (20张 x 5MB)
- 聊天图片: 500MB
- **总计**: ~600MB/用户

**10万用户**:
- 总存储: ~60TB
- 月增长: ~5TB

### 成本预估

**MinIO自建**:
- 服务器: ¥500/月
- 带宽: ¥1000/月
- **总计**: ~¥1500/月

**CDN加速**:
- 流量费: ¥0.15/GB
- 月流量50TB: ¥7500/月

---

**完整的MinIO存储方案设计完成！** 🎉

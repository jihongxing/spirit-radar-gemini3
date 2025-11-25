# 🏭 工厂类使用指南 / Factory Pattern Guide

**文档日期**: 2025年11月26日  
**目的**: 统一管理应用的各种操作和服务

---

## 📋 工厂类概览

### 已实现的工厂类

1. **CacheFactory** - 缓存管理
   - 内存缓存 / Memory cache
   - 本地存储缓存 / Local storage cache
   - 图片缓存 / Image cache

2. **LoggerFactory** - 日志管理
   - 多级别日志 / Multi-level logging
   - 日志导出 / Log export
   - 日志统计 / Log statistics

3. **PerformanceMonitor** - 性能监控
   - 启动时间监测 / Startup time tracking
   - 内存监测 / Memory tracking
   - 帧率监测 / Frame rate tracking

---

## 🔧 CacheFactory 使用指南

### 基本用法

```typescript
import { CacheFactory } from '@/factories';

// 设置缓存
await CacheFactory.set({
    key: 'user_profile',
    value: { id: '1', name: 'John' },
    ttl: 3600000, // 1小时
    type: 'storage'
});

// 获取缓存
const user = await CacheFactory.get('user_profile', 'storage');

// 删除缓存
await CacheFactory.remove('user_profile', 'storage');

// 清空所有缓存
await CacheFactory.clear();
```

### 缓存类型

#### 1. 内存缓存 (Memory Cache)
```typescript
// 快速访问，应用关闭后丢失
await CacheFactory.set({
    key: 'temp_data',
    value: { data: 'temporary' },
    type: 'memory'
});

const data = await CacheFactory.get('temp_data', 'memory');
```

#### 2. 本地存储缓存 (Storage Cache)
```typescript
// 持久化存储，应用关闭后保留
await CacheFactory.set({
    key: 'user_token',
    value: 'token_string',
    ttl: 86400000, // 24小时
    type: 'storage'
});

const token = await CacheFactory.get('user_token', 'storage');
```

#### 3. 图片缓存 (Image Cache)
```typescript
// 缓存图片 URL
await CacheFactory.set({
    key: 'avatar_url',
    value: 'https://example.com/avatar.jpg',
    type: 'image'
});

const imageUrl = await CacheFactory.get('avatar_url', 'image');
```

### 高级用法

```typescript
// 预热缓存
await CacheFactory.warmUp(['user_profile', 'settings', 'notifications']);

// 获取缓存统计
const stats = CacheFactory.getStats();
console.log(`内存缓存: ${stats.memory} 项`);
console.log(`图片缓存: ${stats.image} 项`);
```

---

## 📝 LoggerFactory 使用指南

### 基本用法

```typescript
import { LoggerFactory, LogLevel } from '@/factories';

// 初始化
LoggerFactory.initialize({
    level: LogLevel.INFO,
    enableConsole: true,
    enableFile: false,
    maxLogs: 1000
});

// 记录日志
LoggerFactory.debug('ChatScreen', '调试信息', { userId: '123' });
LoggerFactory.info('ChatScreen', '用户登录成功');
LoggerFactory.warn('ChatScreen', '网络连接缓慢');
LoggerFactory.error('ChatScreen', '发送消息失败', error);
LoggerFactory.fatal('ChatScreen', '应用崩溃', fatalError);
```

### 日志级别

```
DEBUG   - 调试信息，仅在开发环境显示
INFO    - 一般信息，记录应用流程
WARN    - 警告信息，可能的问题
ERROR   - 错误信息，需要处理的问题
FATAL   - 致命错误，应用无法继续运行
```

### 获取和导出日志

```typescript
// 获取所有日志
const allLogs = LoggerFactory.getLogs();

// 获取特定级别的日志
const errors = LoggerFactory.getLogs(LogLevel.ERROR);

// 获取最近的日志
const recentLogs = LoggerFactory.getRecentLogs(50);

// 导出日志为 JSON
const logsJson = LoggerFactory.exportLogs();

// 获取日志统计
const stats = LoggerFactory.getStats();
console.log(`总日志数: ${stats.total}`);
console.log(`错误数: ${stats.error}`);
```

### 设置日志级别

```typescript
// 生产环境只记录 WARN 及以上
LoggerFactory.setLevel(LogLevel.WARN);

// 开发环境记录所有日志
LoggerFactory.setLevel(LogLevel.DEBUG);
```

---

## 📊 PerformanceMonitor 使用指南

### 基本用法

```typescript
import PerformanceMonitor from '@/services/PerformanceMonitor';

// 初始化
PerformanceMonitor.initialize();

// 记录启动时间
PerformanceMonitor.recordStartupTime();

// 记录网络请求
PerformanceMonitor.recordNetworkRequest('https://api.example.com/users', 150);

// 记录帧率
PerformanceMonitor.recordFrame();

// 记录自定义指标
PerformanceMonitor.recordCustomMetric('list_items_count', 100);

// 获取指标
const metrics = PerformanceMonitor.getMetrics();
console.log(metrics);

// 报告指标
PerformanceMonitor.reportMetrics();

// 获取性能评分
const score = PerformanceMonitor.getPerformanceScore();
console.log(`性能评分: ${score}/100`);
```

### 性能评分标准

```
启动时间:
- < 2秒: 满分
- 2-3秒: -5分
- 3-5秒: -15分
- > 5秒: -30分

帧率:
- >= 55fps: 满分
- 45-55fps: -5分
- 30-45fps: -15分
- < 30fps: -30分

网络请求:
- < 1秒: 满分
- 1-2秒: -5分
- 2-5秒: -10分
- > 5秒: -20分
```

---

## 🎯 最佳实践

### 1. 缓存策略

```typescript
// ✅ 好的实践
// 为不同的数据使用不同的缓存类型
await CacheFactory.set({
    key: 'user_profile',
    value: userData,
    ttl: 3600000, // 1小时
    type: 'storage' // 持久化
});

// ❌ 不好的实践
// 缓存过期时间太长
await CacheFactory.set({
    key: 'user_profile',
    value: userData,
    ttl: 86400000 * 365, // 1年太长了
    type: 'storage'
});
```

### 2. 日志记录

```typescript
// ✅ 好的实践
LoggerFactory.error('ChatScreen', '发送消息失败', error, {
    userId: userId,
    messageId: messageId,
    retryCount: retryCount
});

// ❌ 不好的实践
LoggerFactory.error('ChatScreen', '错误: ' + error.toString());
```

### 3. 性能监控

```typescript
// ✅ 好的实践
// 在关键操作前后记录性能
const startTime = Date.now();
await loadData();
const duration = Date.now() - startTime;
PerformanceMonitor.recordNetworkRequest('api/data', duration);

// ❌ 不好的实践
// 频繁记录所有操作
PerformanceMonitor.recordFrame(); // 每帧都调用
```

---

## 📚 集成示例

### 完整的聊天屏幕示例

```typescript
import { CacheFactory, LoggerFactory } from '@/factories';
import PerformanceMonitor from '@/services/PerformanceMonitor';

export const ChatScreen: React.FC = () => {
    useEffect(() => {
        // 初始化
        LoggerFactory.initialize({ level: LogLevel.INFO });
        PerformanceMonitor.initialize();
        
        // 记录屏幕打开
        LoggerFactory.info('ChatScreen', '聊天屏幕已打开');
        PerformanceMonitor.recordStartupTime();
        
        // 加载缓存数据
        loadCachedMessages();
    }, []);

    const loadCachedMessages = async () => {
        try {
            // 从缓存获取消息
            const cachedMessages = await CacheFactory.get('chat_messages', 'storage');
            
            if (cachedMessages) {
                LoggerFactory.info('ChatScreen', '从缓存加载消息');
                setMessages(cachedMessages);
            } else {
                LoggerFactory.info('ChatScreen', '缓存未找到，从服务器加载');
                await fetchMessages();
            }
        } catch (error) {
            LoggerFactory.error('ChatScreen', '加载消息失败', error);
        }
    };

    const handleSendMessage = async (text: string) => {
        try {
            const startTime = Date.now();
            
            // 发送消息
            const result = await sendMessage(text);
            
            // 记录性能
            const duration = Date.now() - startTime;
            PerformanceMonitor.recordNetworkRequest('send_message', duration);
            
            // 缓存消息
            await CacheFactory.set({
                key: `message_${result.id}`,
                value: result,
                ttl: 3600000,
                type: 'storage'
            });
            
            LoggerFactory.info('ChatScreen', '消息发送成功', { messageId: result.id });
        } catch (error) {
            LoggerFactory.error('ChatScreen', '发送消息失败', error);
        }
    };

    return (
        // ... 组件 JSX
    );
};
```

---

## 🔄 工厂类扩展

### 添加新的工厂类

1. 在 `src/factories/` 目录创建新文件
2. 实现工厂类
3. 在 `src/factories/index.ts` 中导出
4. 在应用中使用

### 示例：验证工厂类

```typescript
// src/factories/ValidationFactory.ts
class ValidationFactory {
    public static validateEmail(email: string): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    public static validatePhone(phone: string): boolean {
        return /^1[3-9]\d{9}$/.test(phone);
    }
}

export default ValidationFactory;
```

---

## 🎊 总结

工厂类提供了统一的接口来管理应用的各种操作：

- **CacheFactory**: 统一缓存管理
- **LoggerFactory**: 统一日志管理
- **PerformanceMonitor**: 统一性能监控

通过使用工厂类，我们可以：
- ✅ 提高代码可维护性
- ✅ 统一操作接口
- ✅ 便于测试和调试
- ✅ 提升应用性能

---

**文档版本**: 1.0  
**最后更新**: 2025年11月26日

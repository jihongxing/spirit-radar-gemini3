# 🚀 快速参考指南 / Quick Reference Guide

**文档日期**: 2025年11月26日  
**用途**: 快速查找和使用新增的工具、组件和服务

---

## 📦 新增组件

### LazyImage - 图片懒加载

```typescript
import { LazyImage } from '@/components/LazyImage';

<LazyImage
    source="https://example.com/image.jpg"
    style={{ width: 200, height: 200 }}
    placeholder={require('./placeholder.png')}
    cachePolicy="force-cache"
    onLoad={() => console.log('加载完成')}
    onError={(error) => console.error('加载失败')}
/>
```

**特性**: 占位图、缓存、重试、加载状态

---

### OptimizedFlatList - 优化列表

```typescript
import { OptimizedFlatList } from '@/components/OptimizedFlatList';

<OptimizedFlatList
    data={items}
    renderItem={(item, index) => <ItemComponent item={item} />}
    keyExtractor={(item, index) => item.id}
    isLoading={loading}
    isEmpty={items.length === 0}
    emptyMessage="暂无数据"
/>
```

**特性**: 虚拟化、批量渲染、内存管理、防止重新渲染

---

## 🏭 工厂类

### CacheFactory - 缓存管理

```typescript
import { CacheFactory } from '@/factories';

// 设置缓存
await CacheFactory.set({
    key: 'user_data',
    value: userData,
    ttl: 3600000,
    type: 'storage'
});

// 获取缓存
const data = await CacheFactory.get('user_data', 'storage');

// 删除缓存
await CacheFactory.remove('user_data', 'storage');

// 清空所有缓存
await CacheFactory.clear();

// 获取统计
const stats = CacheFactory.getStats();
```

**类型**: `memory` | `storage` | `image`

---

### LoggerFactory - 日志管理

```typescript
import { LoggerFactory, LogLevel } from '@/factories';

// 初始化
LoggerFactory.initialize({
    level: LogLevel.INFO,
    enableConsole: true
});

// 记录日志
LoggerFactory.debug('Tag', '调试信息', { data: 'value' });
LoggerFactory.info('Tag', '一般信息');
LoggerFactory.warn('Tag', '警告信息');
LoggerFactory.error('Tag', '错误信息', error);
LoggerFactory.fatal('Tag', '致命错误', error);

// 获取日志
const logs = LoggerFactory.getLogs();
const errors = LoggerFactory.getLogs(LogLevel.ERROR);
const recent = LoggerFactory.getRecentLogs(50);

// 导出日志
const json = LoggerFactory.exportLogs();

// 获取统计
const stats = LoggerFactory.getStats();
```

**级别**: `DEBUG` | `INFO` | `WARN` | `ERROR` | `FATAL`

---

### PerformanceMonitor - 性能监控

```typescript
import PerformanceMonitor from '@/services/PerformanceMonitor';

// 初始化
PerformanceMonitor.initialize();

// 记录启动时间
PerformanceMonitor.recordStartupTime();

// 记录网络请求
PerformanceMonitor.recordNetworkRequest('api/users', 150);

// 记录帧率
PerformanceMonitor.recordFrame();

// 记录自定义指标
PerformanceMonitor.recordCustomMetric('list_count', 100);

// 获取指标
const metrics = PerformanceMonitor.getMetrics();

// 报告指标
PerformanceMonitor.reportMetrics();

// 获取性能评分
const score = PerformanceMonitor.getPerformanceScore();

// 重置指标
PerformanceMonitor.reset();
```

---

## 🧪 测试

### 运行测试

```bash
# 运行所有测试
npm test

# 监视模式
npm run test:watch

# 生成覆盖率报告
npm run test:coverage
```

### 编写测试

```typescript
import { render, screen, waitFor } from '@testing-library/react-native';

describe('MyComponent', () => {
    it('应该渲染 / should render', () => {
        const { getByTestId } = render(<MyComponent />);
        expect(getByTestId('component')).toBeTruthy();
    });

    it('应该处理点击 / should handle click', async () => {
        const onPress = jest.fn();
        const { getByText } = render(<Button onPress={onPress} />);
        
        fireEvent.press(getByText('Click'));
        expect(onPress).toHaveBeenCalled();
    });
});
```

---

## 📊 配置文件

### Jest 配置

**文件**: `jest.config.js`

```javascript
module.exports = {
    preset: 'react-native',
    testEnvironment: 'node',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
    // ... 更多配置
};
```

### Jest 设置

**文件**: `jest.setup.js`

- Mock React Native 模块
- Mock Expo 模块
- Mock AsyncStorage
- Mock 地图和 OpenIM

---

## 📚 文档导航

| 文档 | 用途 | 链接 |
|------|------|------|
| PERFORMANCE_OPTIMIZATION_GUIDE.md | 性能优化详细指南 | 性能优化 |
| TESTING_GUIDE.md | 测试框架详细指南 | 测试 |
| FACTORY_PATTERN_GUIDE.md | 工厂类详细指南 | 工厂类 |
| RELEASE_PREPARATION_GUIDE.md | 上线准备详细指南 | 上线 |
| WEEK5_SUMMARY.md | Week 5 总结报告 | 进度 |

---

## 🎯 常见任务

### 任务 1: 在列表中显示图片

```typescript
import { OptimizedFlatList } from '@/components/OptimizedFlatList';
import { LazyImage } from '@/components/LazyImage';

<OptimizedFlatList
    data={items}
    renderItem={(item) => (
        <LazyImage
            source={item.imageUrl}
            style={{ width: '100%', height: 200 }}
            placeholder={require('./placeholder.png')}
        />
    )}
    keyExtractor={(item) => item.id}
/>
```

### 任务 2: 缓存 API 响应

```typescript
import { CacheFactory } from '@/factories';

async function fetchUsers() {
    // 检查缓存
    const cached = await CacheFactory.get('users', 'storage');
    if (cached) return cached;

    // 获取数据
    const response = await api.getUsers();
    
    // 缓存结果
    await CacheFactory.set({
        key: 'users',
        value: response.data,
        ttl: 3600000,
        type: 'storage'
    });

    return response.data;
}
```

### 任务 3: 记录错误

```typescript
import { LoggerFactory } from '@/factories';

try {
    await sendMessage(text);
} catch (error) {
    LoggerFactory.error('ChatScreen', '发送消息失败', error, {
        userId: userId,
        messageLength: text.length
    });
}
```

### 任务 4: 监控性能

```typescript
import PerformanceMonitor from '@/services/PerformanceMonitor';

const startTime = Date.now();

// 执行操作
await loadData();

// 记录性能
const duration = Date.now() - startTime;
PerformanceMonitor.recordNetworkRequest('load_data', duration);
```

---

## 🔍 调试技巧

### 查看所有日志

```typescript
const logs = LoggerFactory.getLogs();
console.log(logs);
```

### 查看性能指标

```typescript
const metrics = PerformanceMonitor.getMetrics();
console.log(metrics);
```

### 查看缓存统计

```typescript
const stats = CacheFactory.getStats();
console.log(`内存缓存: ${stats.memory} 项`);
```

### 导出日志

```typescript
const logsJson = LoggerFactory.exportLogs();
// 保存到文件或发送到服务器
```

---

## ⚡ 性能优化建议

### 1. 使用 LazyImage 替代 Image

```typescript
// ❌ 不推荐
<Image source={{ uri: imageUrl }} />

// ✅ 推荐
<LazyImage source={imageUrl} />
```

### 2. 使用 OptimizedFlatList 替代 FlatList

```typescript
// ❌ 不推荐
<FlatList data={items} renderItem={renderItem} />

// ✅ 推荐
<OptimizedFlatList data={items} renderItem={renderItem} />
```

### 3. 缓存频繁访问的数据

```typescript
// ✅ 缓存用户数据
await CacheFactory.set({
    key: 'current_user',
    value: userData,
    ttl: 86400000, // 24小时
    type: 'storage'
});
```

### 4. 监控关键操作

```typescript
// ✅ 监控 API 请求
const startTime = Date.now();
const response = await api.call();
PerformanceMonitor.recordNetworkRequest('api_call', Date.now() - startTime);
```

---

## 🆘 常见问题

### Q: 如何清空所有缓存?
A: `await CacheFactory.clear();`

### Q: 如何改变日志级别?
A: `LoggerFactory.setLevel(LogLevel.DEBUG);`

### Q: 如何导出性能报告?
A: `PerformanceMonitor.reportMetrics();`

### Q: 如何运行特定的测试?
A: `npm test -- --testNamePattern="should login"`

---

## 📞 获取帮助

- 查看详细文档: 参考上面的文档导航
- 查看示例代码: 参考常见任务部分
- 查看测试用例: 查看 `src/__tests__/` 目录

---

**文档版本**: 1.0  
**最后更新**: 2025年11月26日


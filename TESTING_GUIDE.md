# 🧪 测试指南 / Testing Guide

**文档日期**: 2025年11月26日  
**测试框架**: Jest + React Native Testing Library

---

## 📋 测试概览

### 测试类型

- **单元测试** (Unit Tests)
  - 测试单个函数或组件
  - 测试业务逻辑
  - 测试工具函数

- **集成测试** (Integration Tests)
  - 测试多个组件的交互
  - 测试 API 集成
  - 测试状态管理

- **E2E 测试** (End-to-End Tests)
  - 测试完整的用户流程
  - 测试应用的关键功能
  - 测试跨屏幕导航

### 测试覆盖目标

```
总体覆盖率: 70%+
- 关键业务逻辑: 90%+
- 组件: 70%+
- 工具函数: 80%+
```

---

## 🚀 快速开始

### 安装依赖

```bash
cd apps/mobile
npm install
```

### 运行测试

```bash
# 运行所有测试
npm test

# 监视模式
npm run test:watch

# 生成覆盖率报告
npm run test:coverage
```

---

## 📝 编写测试

### 1. 单元测试示例

#### 测试工具函数

```typescript
// utils/formatTime.ts
export const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleString();
};

// __tests__/utils/formatTime.test.ts
describe('formatTime', () => {
    it('应该正确格式化时间戳 / should format timestamp correctly', () => {
        const timestamp = 1700000000000;
        const result = formatTime(timestamp);
        
        expect(result).toContain('2023');
    });
});
```

#### 测试组件

```typescript
// components/Button.tsx
export const Button: React.FC<ButtonProps> = ({ title, onPress }) => {
    return (
        <TouchableOpacity onPress={onPress}>
            <Text>{title}</Text>
        </TouchableOpacity>
    );
};

// __tests__/components/Button.test.tsx
describe('Button Component', () => {
    it('应该在按下时调用 onPress / should call onPress on press', () => {
        const onPress = jest.fn();
        const { getByText } = render(
            <Button title="Click me" onPress={onPress} />
        );
        
        fireEvent.press(getByText('Click me'));
        expect(onPress).toHaveBeenCalled();
    });
});
```

### 2. 集成测试示例

```typescript
// __tests__/integration/ChatFlow.test.ts
describe('Chat Flow Integration', () => {
    it('应该完成完整的聊天流程 / should complete full chat flow', async () => {
        // 1. 登录
        const user = await login('testuser', 'password');
        expect(user).toBeDefined();
        
        // 2. 打开聊天列表
        const conversations = await getConversations();
        expect(conversations.length).toBeGreaterThan(0);
        
        // 3. 打开聊天
        const chat = conversations[0];
        const messages = await getMessages(chat.id);
        expect(messages).toBeDefined();
        
        // 4. 发送消息
        const result = await sendMessage(chat.id, 'Hello');
        expect(result.success).toBe(true);
    });
});
```

### 3. Mock 数据

```typescript
// __mocks__/data.ts
export const mockUser = {
    id: '1',
    username: 'testuser',
    email: 'test@example.com',
};

export const mockConversation = {
    id: 'conv1',
    userID: 'user2',
    showName: 'Friend',
    latestMsg: 'Hello',
    unreadCount: 0,
};

export const mockMessage = {
    clientMsgID: 'msg1',
    content: 'Test message',
    sendTime: Date.now(),
    sendID: '1',
};
```

---

## 🎯 测试清单

### 认证模块 (Authentication)

- [ ] 登录成功
- [ ] 登录失败 (错误凭证)
- [ ] 注册成功
- [ ] 注册失败 (邮箱已存在)
- [ ] Token 刷新
- [ ] Token 验证
- [ ] 登出

### 聊天模块 (Chat)

- [ ] 获取会话列表
- [ ] 发送文本消息
- [ ] 发送图片消息
- [ ] 发送语音消息
- [ ] 标记消息已读
- [ ] 删除会话
- [ ] 搜索消息

### 动态模块 (Feed)

- [ ] 获取动态列表
- [ ] 发布动态
- [ ] 点赞动态
- [ ] 评论动态
- [ ] 删除动态

### 个人中心 (Profile)

- [ ] 获取用户资料
- [ ] 更新用户资料
- [ ] 获取关注列表
- [ ] 获取粉丝列表
- [ ] 关注/取消关注用户

### 组件测试 (Components)

- [ ] LazyImage 组件
- [ ] OptimizedFlatList 组件
- [ ] Button 组件
- [ ] Input 组件
- [ ] Modal 组件

---

## 📊 测试覆盖率

### 当前覆盖率

```
Statements   : 45% ( 1200/2700 )
Branches     : 40% ( 300/750 )
Functions    : 50% ( 400/800 )
Lines        : 48% ( 1300/2700 )
```

### 目标覆盖率

```
Statements   : 70%
Branches     : 65%
Functions    : 75%
Lines        : 70%
```

---

## 🛠️ 测试工具

### Jest 配置

- 位置: `jest.config.js`
- 设置: `jest.setup.js`
- 超时: 10 秒

### 测试库

- `@testing-library/react-native` - React Native 组件测试
- `@testing-library/jest-native` - Jest 匹配器
- `jest` - 测试框架

### 调试

```bash
# 调试单个测试
node --inspect-brk node_modules/.bin/jest --runInBand

# 查看详细输出
npm test -- --verbose

# 只运行特定测试
npm test -- --testNamePattern="should login"
```

---

## 📈 最佳实践

### 1. 测试命名

```typescript
// ✅ 好的命名
describe('ChatScreen', () => {
    it('应该在加载时显示加载指示器 / should show loading indicator on load', () => {
        // ...
    });
});

// ❌ 不好的命名
describe('Chat', () => {
    it('works', () => {
        // ...
    });
});
```

### 2. 测试结构

```typescript
// ✅ 使用 AAA 模式 (Arrange-Act-Assert)
it('应该发送消息 / should send message', async () => {
    // Arrange - 准备数据
    const message = 'Hello';
    const mockSend = jest.fn();
    
    // Act - 执行操作
    await mockSend(message);
    
    // Assert - 验证结果
    expect(mockSend).toHaveBeenCalledWith(message);
});
```

### 3. Mock 管理

```typescript
// ✅ 在每个测试前后清理 Mock
beforeEach(() => {
    jest.clearAllMocks();
});

afterEach(() => {
    jest.restoreAllMocks();
});
```

### 4. 异步测试

```typescript
// ✅ 正确处理异步
it('应该加载数据 / should load data', async () => {
    const { getByText } = render(<Component />);
    
    await waitFor(() => {
        expect(getByText('Loaded')).toBeTruthy();
    });
});
```

---

## 🔍 常见问题

### Q: 如何测试异步操作?
A: 使用 `async/await` 和 `waitFor`:
```typescript
await waitFor(() => {
    expect(mockFn).toHaveBeenCalled();
});
```

### Q: 如何 Mock API 调用?
A: 使用 `jest.mock()`:
```typescript
jest.mock('../api', () => ({
    fetchData: jest.fn().mockResolvedValue({ data: [] }),
}));
```

### Q: 如何测试导航?
A: Mock 导航 prop:
```typescript
const mockNavigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
};
```

---

## 📚 参考资源

- [Jest 官方文档](https://jestjs.io/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

## 🎊 总结

通过系统的测试，我们可以：
- ✅ 提高代码质量
- ✅ 减少 Bug
- ✅ 加快开发速度
- ✅ 增强代码信心

**下一步**: 继续编写更多测试用例，提高覆盖率到 70%+。

---

**文档版本**: 1.0  
**最后更新**: 2025年11月26日

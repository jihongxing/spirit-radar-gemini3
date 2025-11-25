# 📋 API错误码文档

## 错误响应格式

所有API错误响应遵循统一格式：

```json
{
  "statusCode": 400,
  "message": "错误描述信息",
  "error": "BadRequest",
  "timestamp": "2025-11-25T13:45:00.000Z",
  "path": "/api/posts",
  "details": {
    "field": "content",
    "reason": "内容不能为空"
  }
}
```

---

## HTTP状态码

### 2xx 成功

| 状态码 | 说明 | 使用场景 |
|--------|------|---------|
| **200** | OK | 请求成功 |
| **201** | Created | 资源创建成功 |
| **204** | No Content | 操作成功，无返回内容 |

### 4xx 客户端错误

| 状态码 | 说明 | 使用场景 |
|--------|------|---------|
| **400** | Bad Request | 请求参数错误 |
| **401** | Unauthorized | 未认证或认证失败 |
| **403** | Forbidden | 无权限访问 |
| **404** | Not Found | 资源不存在 |
| **409** | Conflict | 资源冲突 |
| **422** | Unprocessable Entity | 请求格式正确但语义错误 |
| **429** | Too Many Requests | 请求过于频繁 |

### 5xx 服务器错误

| 状态码 | 说明 | 使用场景 |
|--------|------|---------|
| **500** | Internal Server Error | 服务器内部错误 |
| **502** | Bad Gateway | 网关错误 |
| **503** | Service Unavailable | 服务不可用 |
| **504** | Gateway Timeout | 网关超时 |

---

## 业务错误码

### 通用错误 (1000-1999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 1000 | 400 | 请求参数错误 | 必填参数缺失或格式错误 |
| 1001 | 400 | 请求体格式错误 | JSON格式错误 |
| 1002 | 400 | 分页参数错误 | page/limit参数无效 |
| 1003 | 422 | 数据验证失败 | 数据不符合验证规则 |
| 1004 | 500 | 内部服务器错误 | 系统异常 |
| 1005 | 503 | 服务暂时不可用 | 系统维护中 |

### 认证/授权错误 (2000-2999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 2000 | 401 | 未登录 | 缺少认证信息 |
| 2001 | 401 | Token无效 | JWT Token无效或已过期 |
| 2002 | 401 | Token已过期 | JWT Token已过期 |
| 2003 | 403 | 无权限 | 缺少执行该操作的权限 |
| 2004 | 401 | 用户名或密码错误 | 登录凭证错误 |
| 2005 | 401 | 账号已被禁用 | 用户账号被封禁 |
| 2006 | 401 | 账号未激活 | 用户账号未完成激活 |
| 2007 | 403 | 需要管理员权限 | 需要admin角色 |

### 用户相关错误 (3000-3999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 3000 | 404 | 用户不存在 | 用户ID不存在 |
| 3001 | 409 | 用户名已存在 | 注册时用户名重复 |
| 3002 | 409 | 邮箱已被注册 | 邮箱已被其他用户使用 |
| 3003 | 409 | 手机号已被注册 | 手机号已被其他用户使用 |
| 3004 | 400 | 昵称包含敏感词 | 用户昵称违规 |
| 3005 | 400 | 个人简介过长 | 超出字数限制 |
| 3006 | 400 | 头像上传失败 | 图片格式或大小不符合要求 |

### 动态相关错误 (4000-4999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 4000 | 404 | 动态不存在 | 动态ID不存在或已被删除 |
| 4001 | 400 | 内容不能为空 | 动态内容和媒体都为空 |
| 4002 | 400 | 内容过长 | 超出2000字符限制 |
| 4003 | 400 | 媒体文件过多 | 超出9个文件限制 |
| 4004 | 400 | 内容包含敏感词 | 动态内容违规 |
| 4005 | 403 | 无权编辑该动态 | 只能编辑自己的动态 |
| 4006 | 403 | 无权删除该动态 | 只能删除自己的动态 |
| 4007 | 409 | 动态已被删除 | 操作已删除的动态 |
| 4008 | 400 | 可见性设置无效 | visibility参数错误 |
| 4009 | 429 | 发布过于频繁 | 触发速率限制 |

### 评论相关错误 (5000-5999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 5000 | 404 | 评论不存在 | 评论ID不存在或已被删除 |
| 5001 | 400 | 评论内容不能为空 | 评论内容为空 |
| 5002 | 400 | 评论内容过长 | 超出500字符限制 |
| 5003 | 400 | 评论包含敏感词 | 评论内容违规 |
| 5004 | 404 | 父评论不存在 | 回复的评论不存在 |
| 5005 | 400 | 评论层级过深 | 超出最大回复层级 |
| 5006 | 403 | 无权删除该评论 | 只能删除自己的评论 |
| 5007 | 404 | 目标动态不存在 | 评论的动态不存在 |
| 5008 | 429 | 评论过于频繁 | 触发速率限制 |

### 点赞相关错误 (6000-6999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 6000 | 404 | 目标不存在 | 点赞的目标不存在 |
| 6001 | 409 | 已经点过赞 | 重复点赞 |
| 6002 | 404 | 未点赞 | 取消点赞时发现未点赞 |
| 6003 | 400 | 目标类型无效 | targetType参数错误 |
| 6004 | 429 | 点赞过于频繁 | 触发速率限制 |

### 关注相关错误 (7000-7999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 7000 | 404 | 用户不存在 | 关注的用户不存在 |
| 7001 | 400 | 不能关注自己 | 关注目标是自己 |
| 7002 | 409 | 已经关注 | 重复关注 |
| 7003 | 404 | 未关注 | 取消关注时发现未关注 |
| 7004 | 429 | 关注过于频繁 | 触发速率限制 |

### 文件上传错误 (8000-8999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 8000 | 400 | 文件不能为空 | 未选择文件 |
| 8001 | 400 | 文件类型不支持 | 文件格式不正确 |
| 8002 | 400 | 文件过大 | 超出文件大小限制 |
| 8003 | 400 | 文件名包含非法字符 | 文件名格式错误 |
| 8004 | 500 | 文件上传失败 | 上传过程出错 |
| 8005 | 400 | 图片尺寸不符合要求 | 图片宽高限制 |

### 安全相关错误 (9000-9999)

| 错误码 | HTTP状态码 | 消息 | 说明 |
|--------|-----------|------|------|
| 9000 | 400 | 请求包含恶意内容 | XSS/SQL注入检测 |
| 9001 | 429 | 请求过于频繁 | 触发全局速率限制 |
| 9002 | 403 | IP已被封禁 | IP被加入黑名单 |
| 9003 | 400 | CSRF验证失败 | CSRF Token无效 |
| 9004 | 400 | 验证码错误 | 图形验证码错误 |
| 9005 | 400 | 验证码已过期 | 验证码超时 |

---

## 错误响应示例

### 示例1: 参数验证错误

**请求**:
```http
POST /api/posts
Content-Type: application/json

{
  "content": "",
  "mediaUrls": []
}
```

**响应**:
```json
{
  "statusCode": 400,
  "message": "内容不能为空",
  "error": "BadRequest",
  "errorCode": 4001,
  "timestamp": "2025-11-25T13:45:00.000Z",
  "path": "/api/posts"
}
```

### 示例2: 认证失败

**请求**:
```http
GET /api/posts/me
```

**响应**:
```json
{
  "statusCode": 401,
  "message": "未登录",
  "error": "Unauthorized",
  "errorCode": 2000,
  "timestamp": "2025-11-25T13:45:00.000Z",
  "path": "/api/posts/me"
}
```

### 示例3: 资源不存在

**请求**:
```http
GET /api/posts/invalid-id
```

**响应**:
```json
{
  "statusCode": 404,
  "message": "动态不存在",
  "error": "NotFound",
  "errorCode": 4000,
  "timestamp": "2025-11-25T13:45:00.000Z",
  "path": "/api/posts/invalid-id"
}
```

### 示例4: 速率限制

**请求**:
```http
POST /api/posts
(快速连续发送多个请求)
```

**响应**:
```json
{
  "statusCode": 429,
  "message": "发布过于频繁",
  "error": "TooManyRequests",
  "errorCode": 4009,
  "timestamp": "2025-11-25T13:45:00.000Z",
  "path": "/api/posts",
  "retryAfter": 60
}
```

### 示例5: 敏感词检测

**请求**:
```http
POST /api/posts
Content-Type: application/json

{
  "content": "包含违禁内容的文本"
}
```

**响应**:
```json
{
  "statusCode": 400,
  "message": "内容包含敏感词",
  "error": "BadRequest",
  "errorCode": 4004,
  "timestamp": "2025-11-25T13:45:00.000Z",
  "path": "/api/posts",
  "details": {
    "detectedWords": ["违禁词1", "违禁词2"],
    "categories": ["political", "illegal"]
  }
}
```

---

## 错误处理最佳实践

### 客户端处理

```typescript
// TypeScript示例
async function createPost(content: string) {
  try {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ content })
    });

    if (!response.ok) {
      const error = await response.json();
      
      // 根据错误码处理
      switch (error.errorCode) {
        case 2001:
        case 2002:
          // Token无效或过期，跳转登录
          redirectToLogin();
          break;
        case 4004:
          // 敏感词，提示用户修改
          showSensitiveWordError(error.details.detectedWords);
          break;
        case 4009:
          // 速率限制，提示稍后重试
          showRateLimitError(error.retryAfter);
          break;
        default:
          // 通用错误处理
          showError(error.message);
      }
      
      return;
    }

    const data = await response.json();
    return data;
  } catch (err) {
    // 网络错误等
    showError('网络连接失败，请稍后重试');
  }
}
```

### 错误重试策略

```typescript
// 可重试的错误码
const RETRYABLE_ERRORS = [
  429, // 速率限制
  500, // 服务器错误
  502, // 网关错误
  503, // 服务不可用
  504  // 网关超时
];

async function fetchWithRetry(url: string, options: any, maxRetries = 3) {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      
      if (response.ok) {
        return response;
      }
      
      if (!RETRYABLE_ERRORS.includes(response.status)) {
        // 不可重试的错误，直接返回
        return response;
      }
      
      lastError = response;
      
      // 指数退避
      const delay = Math.min(1000 * Math.pow(2, i), 10000);
      await new Promise(resolve => setTimeout(resolve, delay));
      
    } catch (err) {
      lastError = err;
    }
  }
  
  throw lastError;
}
```

---

## 常见问题

### Q: 如何区分不同类型的400错误？

A: 使用`errorCode`字段。同样是400状态码，但errorCode可以精确定位问题：
- 4001: 内容为空
- 4002: 内容过长
- 4004: 包含敏感词

### Q: Token过期后如何处理？

A: 
1. 检测到2002错误码（Token已过期）
2. 尝试使用refresh token刷新
3. 如果刷新失败，跳转到登录页
4. 登录成功后，重试原请求

### Q: 如何处理速率限制？

A:
1. 检测到429状态码
2. 读取`retryAfter`字段（秒数）
3. 等待指定时间后重试
4. 或提示用户稍后再试

### Q: 生产环境是否返回详细错误信息？

A:
- 开发环境：返回详细的堆栈信息
- 生产环境：只返回用户友好的错误消息
- 敏感信息（如SQL错误）不会暴露给客户端

---

**文档版本**: v1.0.0  
**最后更新**: 2025年11月25日  
**维护者**: Spirit Radar开发团队

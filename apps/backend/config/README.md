# 敏感词管理配置文档

## 📁 配置文件位置

```
config/
└── sensitive-words.json    # 敏感词配置文件
```

## 📋 配置文件格式

```json
{
  "version": "1.0.0",           // 版本号
  "lastUpdate": "2025-11-25",   // 最后更新日期
  "categories": {               // 按类别分类的敏感词
    "political": {              // 类别键名
      "name": "政治敏感词",      // 类别名称（中文）
      "enabled": true,           // 是否启用该类别
      "words": [                 // 敏感词列表
        "敏感词1",
        "敏感词2"
      ]
    }
  }
}
```

## 🏷️ 敏感词类别

| 类别键名 | 类别名称 | 说明 | 默认状态 |
|---------|---------|------|---------|
| `political` | 政治敏感词 | 政治相关敏感内容 | ✅ 启用 |
| `pornographic` | 色情低俗词汇 | 色情、低俗内容 | ✅ 启用 |
| `gambling` | 赌博相关 | 赌博、博彩相关 | ✅ 启用 |
| `violence` | 暴力相关 | 暴力、血腥内容 | ✅ 启用 |
| `illegal` | 违法犯罪 | 违法犯罪活动 | ✅ 启用 |
| `advertisement` | 广告营销 | 垃圾广告、营销 | ✅ 启用 |
| `abuse` | 辱骂词汇 | 侮辱、谩骂内容 | ✅ 启用 |

## 🔧 使用方法

### 1. 启用/禁用某个类别

修改类别的 `enabled` 字段：

```json
{
  "categories": {
    "advertisement": {
      "name": "广告营销",
      "enabled": false,  // 禁用广告类敏感词
      "words": [...]
    }
  }
}
```

### 2. 添加新的敏感词

在对应类别的 `words` 数组中添加：

```json
{
  "categories": {
    "illegal": {
      "name": "违法犯罪",
      "enabled": true,
      "words": [
        "贩毒",
        "走私",
        "新增敏感词"  // 添加新词
      ]
    }
  }
}
```

### 3. 创建新的类别

添加新的类别对象：

```json
{
  "categories": {
    "custom_category": {
      "name": "自定义类别",
      "enabled": true,
      "words": [
        "自定义敏感词1",
        "自定义敏感词2"
      ]
    }
  }
}
```

### 4. 热更新敏感词库

无需重启服务器，通过API热更新：

```bash
# 使用管理员权限调用重载接口
POST /api/admin/sensitive-words/reload
Authorization: Bearer {admin_token}
```

## 📊 查看敏感词统计

```bash
GET /api/admin/sensitive-words/statistics
Authorization: Bearer {admin_token}
```

响应示例：
```json
{
  "total": 50,
  "categories": {
    "political": 9,
    "pornographic": 8,
    "gambling": 7,
    "violence": 6,
    "illegal": 7,
    "advertisement": 7,
    "abuse": 6
  }
}
```

## 🎯 最佳实践

### 1. 敏感词命名规范
- 使用小写字母（系统会自动转换为小写）
- 避免单个字符（容易误判）
- 使用完整词语而非片段

### 2. 定期维护
- 每周审查和更新敏感词库
- 根据用户举报添加新的敏感词
- 删除过时或误判的敏感词

### 3. 版本管理
- 每次修改后更新 `version` 和 `lastUpdate`
- 建议使用语义化版本号（如 1.0.0 → 1.1.0）
- 保留历史版本备份

### 4. 性能优化
- 单个类别建议不超过1000个词
- 避免过长的敏感词（建议<20字符）
- 定期清理无效或重复的词

## 🔐 安全建议

### 1. 文件权限
```bash
# 设置配置文件为只读
chmod 644 config/sensitive-words.json
```

### 2. 访问控制
- 仅管理员可编辑配置文件
- 普通用户无法查看完整敏感词列表
- API访问需要管理员权限

### 3. 审计日志
系统会自动记录以下操作：
- 敏感词库加载/重载
- 敏感词检测触发
- 配置文件修改

## 📝 配置文件示例

### 最小配置
```json
{
  "version": "1.0.0",
  "lastUpdate": "2025-11-25",
  "categories": {
    "general": {
      "name": "通用敏感词",
      "enabled": true,
      "words": ["敏感词1", "敏感词2"]
    }
  }
}
```

### 完整配置
参考 `sensitive-words.json` 文件

## 🚀 高级功能

### 1. 从数据库加载（可选）

如需从数据库管理敏感词，可以：

1. 创建敏感词数据表
```sql
CREATE TABLE sensitive_words (
  id UUID PRIMARY KEY,
  category VARCHAR(50),
  word VARCHAR(100),
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);
```

2. 修改加载逻辑（在 `SensitiveWordFilter` 中）
```typescript
async loadFromDatabase() {
  const words = await this.prisma.sensitiveWord.findMany({
    where: { enabled: true }
  });
  // 处理并加载...
}
```

### 2. 正则表达式支持（可选）

在配置中添加正则模式：
```json
{
  "patterns": {
    "phone": "\\d{3}-\\d{4}-\\d{4}",
    "email": "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}"
  }
}
```

### 3. 多语言支持（可选）

为不同语言创建不同配置文件：
- `sensitive-words.zh-CN.json` - 中文
- `sensitive-words.en-US.json` - 英文

## 🐛 故障排查

### 问题1: 敏感词不生效
**原因**: 配置文件格式错误或未重载
**解决**: 
1. 验证JSON格式
2. 调用 `/api/admin/sensitive-words/reload`

### 问题2: 误判过多
**原因**: 敏感词过于宽泛
**解决**: 
1. 使用更具体的词语
2. 避免单字敏感词
3. 考虑使用白名单

### 问题3: 性能下降
**原因**: 敏感词数量过多
**解决**: 
1. 优化敏感词列表
2. 启用DFA算法优化
3. 禁用不必要的类别

## 📞 技术支持

如有问题，请联系：
- 技术团队
- 或查看代码文档: `src/common/security/sensitive-word.filter.ts`

---

**最后更新**: 2025年11月25日  
**维护者**: Spirit Radar 开发团队

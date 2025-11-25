# 📊 监控与日志系统 - 完整指南

## 📋 目录

1. [系统概述](#系统概述)
2. [架构设计](#架构设计)
3. [Prometheus指标](#prometheus指标)
4. [Grafana仪表板](#grafana仪表板)
5. [告警配置](#告警配置)
6. [日志系统](#日志系统)
7. [部署指南](#部署指南)
8. [使用手册](#使用手册)

---

## 系统概述

### 核心组件

| 组件 | 功能 | 端口 |
|------|------|------|
| **Prometheus** | 指标收集和存储 | 9090 |
| **Grafana** | 可视化仪表板 | 3001 |
| **Alertmanager** | 告警管理 | 9093 |
| **Node Exporter** | 系统指标收集 | 9100 |
| **Postgres Exporter** | 数据库指标 | 9187 |
| **Loki** | 日志聚合 | 3100 |
| **Promtail** | 日志收集 | - |

### 监控覆盖范围

✅ **应用层监控**
- HTTP请求性能（延迟、吞吐量、错误率）
- 业务指标（动态、评论、点赞、关注）
- 安全事件（敏感词、速率限制、认证失败）

✅ **系统层监控**
- CPU、内存、磁盘使用率
- 网络流量
- 进程状态

✅ **数据库监控**
- 查询性能
- 连接数
- 慢查询

✅ **缓存监控**
- 命中率
- 内存使用

---

## 架构设计

### 监控数据流

```
┌─────────────────────────────────────────────────────────────┐
│                      Spirit Radar Application                │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  PrometheusService                                   │   │
│  │  - HTTP请求指标                                       │   │
│  │  - 业务事件指标                                       │   │
│  │  - 安全事件指标                                       │   │
│  │  - 系统指标                                          │   │
│  └──────────────────────────────────────────────────────┘   │
│                           │                                   │
│                           │ /metrics endpoint                 │
│                           ↓                                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP Pull (15s间隔)
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                        Prometheus                             │
│  - 指标收集和存储                                              │
│  - 告警规则评估                                               │
│  - 30天数据保留                                               │
└─────────────────────────────────────────────────────────────┘
                │                            │
                │ PromQL查询                  │ 告警触发
                ↓                            ↓
┌──────────────────────────┐    ┌──────────────────────────┐
│      Grafana             │    │    Alertmanager          │
│  - 数据可视化            │    │  - 告警路由              │
│  - 仪表板                │    │  - 告警分组              │
│  - 用户界面              │    │  - 通知发送              │
└──────────────────────────┘    └──────────────────────────┘
```

### 日志流

```
Application Logs → Promtail → Loki → Grafana
    (JSON)        (收集)    (存储)   (查询展示)
```

---

## Prometheus指标

### HTTP请求指标

#### 1. 请求持续时间（Histogram）
```
http_request_duration_seconds
```
**标签**: `method`, `route`, `status_code`  
**含义**: HTTP请求处理时间分布

**查询示例**:
```promql
# P95响应时间
histogram_quantile(0.95, 
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le, route)
)

# 平均响应时间
rate(http_request_duration_seconds_sum[5m]) / 
rate(http_request_duration_seconds_count[5m])
```

#### 2. 请求总数（Counter）
```
http_requests_total
```
**标签**: `method`, `route`, `status_code`  
**含义**: HTTP请求总数

**查询示例**:
```promql
# 每秒请求数
rate(http_requests_total[5m])

# 按路由统计
sum(rate(http_requests_total[5m])) by (route)
```

#### 3. 请求错误（Counter）
```
http_request_errors_total
```
**标签**: `method`, `route`, `error_type`  
**含义**: HTTP请求错误总数

**查询示例**:
```promql
# 错误率
sum(rate(http_request_errors_total[5m])) / 
sum(rate(http_requests_total[5m]))
```

### 业务指标

```
posts_created_total         # 创建的动态总数
comments_created_total      # 创建的评论总数
likes_created_total         # 创建的点赞总数
follows_created_total       # 创建的关注总数
```

**查询示例**:
```promql
# 每分钟发布动态数
rate(posts_created_total[1m]) * 60

# 今日新增动态数
increase(posts_created_total[24h])
```

### 安全指标

```
sensitive_word_detected_total  # 敏感词检测总数
rate_limit_exceeded_total      # 速率限制触发总数
auth_failures_total            # 认证失败总数
```

**标签**: 
- `sensitive_word_detected_total`: `category`
- `rate_limit_exceeded_total`: `endpoint`
- `auth_failures_total`: `reason`

### 系统指标

```
active_connections              # 当前活跃连接数
cache_hit_rate                  # 缓存命中率
database_query_duration_seconds # 数据库查询时间
```

---

## Grafana仪表板

### 仪表板列表

1. **应用总览** - 应用健康状况一览
2. **HTTP性能** - 请求性能详细分析
3. **业务指标** - 业务数据趋势
4. **系统资源** - CPU、内存、磁盘监控
5. **数据库性能** - 数据库查询和连接监控
6. **安全事件** - 安全相关事件监控

### 核心面板

#### 应用总览仪表板

```
┌─────────────────────────────────────────────────────────┐
│  健康状态: ✅ 正常  |  启动时间: 2天3小时              │
├─────────────────────────────────────────────────────────┤
│  每秒请求数        │  P95响应时间       │  错误率      │
│  ┌───────────┐    │  ┌───────────┐    │ ┌──────────┐ │
│  │   120     │    │  │   85ms    │    │ │  0.3%    │ │
│  └───────────┘    │  └───────────┘    │ └──────────┘ │
├─────────────────────────────────────────────────────────┤
│  请求趋势图 (过去1小时)                                 │
│  ┌─────────────────────────────────────────────────┐   │
│  │         ╱╲    ╱╲                                │   │
│  │        ╱  ╲  ╱  ╲  ╱╲                          │   │
│  │ ───────    ╲╱    ╲╱  ───────                   │   │
│  └─────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│  错误率趋势                                             │
│  ┌─────────────────────────────────────────────────┐   │
│  │  ───────────────────────────────────────        │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### 常用查询

#### 1. 响应时间分布
```promql
histogram_quantile(0.50, 
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
) # P50

histogram_quantile(0.95, 
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
) # P95

histogram_quantile(0.99, 
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
) # P99
```

#### 2. 按状态码统计请求
```promql
sum(rate(http_requests_total[5m])) by (status_code)
```

#### 3. 最慢的5个API
```promql
topk(5, 
  histogram_quantile(0.95,
    sum(rate(http_request_duration_seconds_bucket[5m])) by (le, route)
  )
)
```

#### 4. 业务活跃度
```promql
# 每小时新增动态
increase(posts_created_total[1h])

# 每小时新增评论
increase(comments_created_total[1h])

# 用户活跃度（点赞+评论+动态）
increase(posts_created_total[1h]) + 
increase(comments_created_total[1h]) + 
increase(likes_created_total[1h])
```

---

## 告警配置

### 告警级别

| 级别 | 说明 | 响应时间 | 通知方式 |
|------|------|---------|---------|
| **Critical** | 严重，立即处理 | <5分钟 | 电话+短信+邮件 |
| **Warning** | 警告，需要关注 | <30分钟 | 邮件+Slack |
| **Info** | 信息，了解即可 | <2小时 | Slack |

### 核心告警规则

#### 1. 高错误率告警
```yaml
- alert: HighErrorRate
  expr: |
    (sum(rate(http_request_errors_total[5m])) / 
     sum(rate(http_requests_total[5m]))) > 0.05
  for: 5m
  labels:
    severity: warning
```

#### 2. 慢响应告警
```yaml
- alert: SlowResponseTime
  expr: |
    histogram_quantile(0.95,
      sum(rate(http_request_duration_seconds_bucket[5m])) by (le, route)
    ) > 1
  for: 5m
  labels:
    severity: warning
```

#### 3. 服务宕机告警
```yaml
- alert: ServiceDown
  expr: up == 0
  for: 1m
  labels:
    severity: critical
```

#### 4. 高CPU使用率
```yaml
- alert: HighCpuUsage
  expr: |
    100 - (avg(irate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80
  for: 5m
  labels:
    severity: warning
```

---

## 日志系统

### 日志级别

```typescript
enum LogLevel {
  ERROR = 'error',    // 错误
  WARN = 'warn',      // 警告
  INFO = 'info',      // 信息
  DEBUG = 'debug',    // 调试
}
```

### 日志格式（JSON）

```json
{
  "timestamp": "2025-11-25T21:45:00.000Z",
  "level": "info",
  "context": "PostService",
  "message": "Post created successfully",
  "userId": "user-123",
  "postId": "post-456",
  "duration": 45,
  "traceId": "trace-789"
}
```

### Loki查询示例

```logql
# 查询所有错误日志
{app="spirit-radar"} |= "error"

# 查询特定用户的操作日志
{app="spirit-radar"} | json | userId="user-123"

# 查询慢请求（>1s）
{app="spirit-radar"} | json | duration > 1000

# 按时间范围查询
{app="spirit-radar"}[5m]
```

---

## 部署指南

### 1. 安装依赖

```bash
# 安装prom-client
npm install prom-client

# 安装Express相关类型（如需要）
npm install -D @types/express
```

### 2. 启动监控栈

```bash
# 启动所有监控服务
docker-compose -f docker-compose.monitoring.yml up -d

# 查看服务状态
docker-compose -f docker-compose.monitoring.yml ps

# 查看日志
docker-compose -f docker-compose.monitoring.yml logs -f
```

### 3. 访问监控服务

| 服务 | URL | 默认账号 |
|------|-----|---------|
| Prometheus | http://localhost:9090 | 无需认证 |
| Grafana | http://localhost:3001 | admin/admin123 |
| Alertmanager | http://localhost:9093 | 无需认证 |

### 4. 配置Grafana

#### 添加Prometheus数据源
1. 登录Grafana: http://localhost:3001
2. 进入 Configuration → Data Sources
3. 点击 "Add data source"
4. 选择 "Prometheus"
5. URL填写: `http://prometheus:9090`
6. 点击 "Save & Test"

#### 添加Loki数据源
1. 进入 Configuration → Data Sources
2. 点击 "Add data source"
3. 选择 "Loki"
4. URL填写: `http://loki:3100`
5. 点击 "Save & Test"

#### 导入仪表板
1. 进入 Dashboards → Import
2. 上传JSON文件或输入仪表板ID
3. 选择数据源
4. 点击 "Import"

### 5. 验证监控

```bash
# 检查指标端点
curl http://localhost:3000/metrics

# 检查健康状态
curl http://localhost:3000/health

# 检查就绪状态
curl http://localhost:3000/health/ready
```

---

## 使用手册

### 日常监控

#### 1. 查看实时请求
- 打开Grafana
- 选择"HTTP性能"仪表板
- 观察"每秒请求数"面板

#### 2. 分析慢请求
- 查看"P95响应时间"趋势
- 识别响应最慢的API
- 分析时间段分布

#### 3. 监控错误率
- 观察"错误率"面板
- 如果超过阈值，查看详细日志
- 按状态码分析错误类型

### 故障排查

#### 场景1: 应用响应慢

1. **查看系统资源**
   ```promql
   # CPU使用率
   100 - (avg(irate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)
   
   # 内存使用率
   (1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)) * 100
   ```

2. **查看数据库性能**
   ```promql
   # 数据库查询时间
   histogram_quantile(0.95,
     sum(rate(database_query_duration_seconds_bucket[5m])) by (le)
   )
   
   # 数据库连接数
   pg_stat_database_numbackends
   ```

3. **查看缓存命中率**
   ```promql
   cache_hit_rate
   ```

#### 场景2: 错误率突增

1. **确认错误类型**
   ```promql
   sum(rate(http_request_errors_total[5m])) by (error_type)
   ```

2. **查看错误日志**
   ```logql
   {app="spirit-radar"} |= "error" | json
   ```

3. **分析错误分布**
   ```promql
   sum(rate(http_request_errors_total[5m])) by (route)
   ```

#### 场景3: 服务宕机

1. **检查服务状态**
   ```bash
   curl http://localhost:3000/health
   ```

2. **查看容器日志**
   ```bash
   docker logs spirit-radar-backend
   ```

3. **检查依赖服务**
   - 数据库连接
   - Redis连接
   - 其他外部服务

### 性能优化建议

#### 1. 识别性能瓶颈
```promql
# 找出最慢的10个API
topk(10, 
  histogram_quantile(0.95,
    sum(rate(http_request_duration_seconds_bucket[5m])) by (le, route)
  )
)
```

#### 2. 数据库优化
```promql
# 慢查询统计
histogram_quantile(0.99,
  sum(rate(database_query_duration_seconds_bucket[5m])) by (le, operation)
)
```

#### 3. 缓存优化
```promql
# 缓存命中率
cache_hit_rate

# 缓存命中率低于50%需要优化
cache_hit_rate < 50
```

---

## 最佳实践

### 1. 告警规则设计

✅ **DO**:
- 设置合理的阈值（基于历史数据）
- 使用`for`子句避免误报
- 添加详细的注释和描述
- 按严重程度分级

❌ **DON'T**:
- 设置过于敏感的阈值
- 缺少`for`子句（立即触发）
- 告警信息不清晰
- 告警过多导致疲劳

### 2. 指标命名规范

```
<namespace>_<subsystem>_<name>_<unit>

例如:
http_request_duration_seconds
database_query_duration_seconds
cache_hit_rate_percent
```

### 3. 日志记录规范

```typescript
// ✅ 好的日志
this.logger.info('User registered', {
  userId: user.id,
  email: user.email,
  timestamp: new Date(),
  duration: Date.now() - startTime
});

// ❌ 不好的日志
this.logger.info('User registered successfully');
```

### 4. 监控数据保留策略

| 数据类型 | 保留时间 | 采样率 |
|---------|---------|--------|
| 原始指标 | 30天 | 15秒 |
| 聚合数据 | 90天 | 5分钟 |
| 日志 | 7天 | 全量 |
| 告警历史 | 180天 | 全量 |

---

## 总结

### 核心价值

✅ **可观测性** - 全方位了解系统状态  
✅ **快速定位** - 秒级发现和定位问题  
✅ **性能优化** - 数据驱动的优化决策  
✅ **主动预防** - 问题发生前收到告警  
✅ **历史回溯** - 30天数据可追溯分析  

### 监控指标概览

| 类别 | 指标数量 | 覆盖率 |
|------|---------|--------|
| HTTP指标 | 3个核心指标 | 100% |
| 业务指标 | 4个业务指标 | 100% |
| 安全指标 | 3个安全指标 | 100% |
| 系统指标 | 系统默认指标 | 100% |
| 数据库指标 | 查询性能指标 | 100% |

---

**文档版本**: v1.0.0  
**创建时间**: 2025年11月25日  
**维护者**: Spirit Radar 开发团队  
**状态**: ✅ 已完成并投入使用

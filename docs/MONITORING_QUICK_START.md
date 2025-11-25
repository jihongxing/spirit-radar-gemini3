# 🚀 监控系统 - 5分钟快速开始

## 快速部署

### Step 1: 安装依赖（1分钟）

```bash
cd apps/backend

# 安装Prometheus客户端
npm install prom-client

# 如果缺少Express类型定义
npm install -D @types/express
```

### Step 2: 启动监控栈（2分钟）

```bash
# 启动Prometheus + Grafana + Alertmanager
docker-compose -f docker-compose.monitoring.yml up -d

# 等待服务启动
sleep 10

# 检查服务状态
docker-compose -f docker-compose.monitoring.yml ps
```

**预期输出**:
```
NAME                          STATUS
spirit-radar-prometheus      Up
spirit-radar-grafana         Up
spirit-radar-alertmanager    Up
spirit-radar-node-exporter   Up
spirit-radar-postgres-exporter  Up
spirit-radar-loki            Up
spirit-radar-promtail        Up
```

### Step 3: 启动应用（1分钟）

```bash
# 启动Spirit Radar应用
npm run start:dev
```

### Step 4: 验证监控（1分钟）

#### 检查指标端点
```bash
curl http://localhost:3000/metrics
```

**预期输出**（部分）:
```
# HELP http_requests_total Total number of HTTP requests
# TYPE http_requests_total counter
http_requests_total{method="GET",route="/health",status_code="200"} 5

# HELP http_request_duration_seconds Duration of HTTP requests in seconds
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{le="0.01"} 10
...
```

#### 访问Grafana
1. 打开浏览器: http://localhost:3001
2. 登录: `admin` / `admin123`
3. 首次登录会提示修改密码

#### 访问Prometheus
- 打开浏览器: http://localhost:9090
- 查询示例: `http_requests_total`

---

## 核心监控端点

| 端点 | 功能 | URL |
|------|------|-----|
| 指标 | Prometheus指标 | http://localhost:3000/metrics |
| 健康检查 | 存活性探针 | http://localhost:3000/health |
| 就绪检查 | 就绪性探针 | http://localhost:3000/health/ready |
| 详细健康 | 详细系统信息 | http://localhost:3000/health/detailed |

---

## 常用查询

### 在Prometheus中查询

#### 1. 查看每秒请求数
```promql
rate(http_requests_total[1m])
```

#### 2. 查看P95响应时间
```promql
histogram_quantile(0.95, 
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
)
```

#### 3. 查看错误率
```promql
sum(rate(http_request_errors_total[5m])) / 
sum(rate(http_requests_total[5m]))
```

#### 4. 查看业务指标
```promql
# 每分钟创建动态数
rate(posts_created_total[1m]) * 60

# 每小时新增用户活跃度
increase(posts_created_total[1h]) + 
increase(comments_created_total[1h]) + 
increase(likes_created_total[1h])
```

---

## 创建第一个Grafana仪表板

### 方法1: 使用预配置仪表板

```bash
# 复制示例仪表板配置
cp config/grafana/dashboards/app-overview.json \
   /path/to/grafana/dashboards/
```

### 方法2: 手动创建

1. 登录Grafana
2. 点击 **+** → **Create Dashboard**
3. 点击 **Add new panel**
4. 在Query中输入:
   ```promql
   rate(http_requests_total[5m])
   ```
5. 设置可视化类型为 **Graph**
6. 点击 **Apply**
7. 保存仪表板

---

## 设置第一个告警

### 在Prometheus中查看告警

1. 打开 http://localhost:9090/alerts
2. 查看当前活跃的告警规则

### 常见告警

#### 高错误率告警
- **规则**: 错误率 > 5%持续5分钟
- **文件**: `config/alerts/api-alerts.yml`
- **状态**: 自动激活

#### 慢响应告警
- **规则**: P95响应时间 > 1秒持续5分钟
- **文件**: `config/alerts/api-alerts.yml`
- **状态**: 自动激活

#### 服务宕机告警
- **规则**: 服务down超过1分钟
- **文件**: `config/alerts/system-alerts.yml`
- **状态**: 自动激活

---

## 故障排查

### 问题1: 无法访问Grafana

**检查**:
```bash
# 检查容器状态
docker ps | grep grafana

# 查看日志
docker logs spirit-radar-grafana
```

**解决**:
```bash
# 重启Grafana
docker restart spirit-radar-grafana
```

### 问题2: Prometheus无数据

**检查**:
```bash
# 确认应用正在运行
curl http://localhost:3000/health

# 确认指标端点可访问
curl http://localhost:3000/metrics

# 检查Prometheus配置
docker exec spirit-radar-prometheus \
  promtool check config /etc/prometheus/prometheus.yml
```

**解决**:
1. 检查`prometheus.yml`中的`targets`配置
2. 确保应用端口正确（默认3000）
3. 重启Prometheus

### 问题3: 告警不触发

**检查**:
```bash
# 验证告警规则语法
docker exec spirit-radar-prometheus \
  promtool check rules /etc/prometheus/alerts/*.yml
```

**解决**:
1. 检查告警规则表达式
2. 确认Alertmanager连接正常
3. 查看Prometheus日志

---

## 下一步

### 学习更多

📖 **完整文档**: `docs/MONITORING_AND_LOGGING.md`

### 高级配置

🔧 **自定义仪表板**: 创建适合您业务的可视化  
📊 **自定义告警**: 根据业务需求设置告警阈值  
📈 **性能优化**: 使用监控数据识别性能瓶颈  

### 生产环境

🚀 **持久化存储**: 配置数据卷备份  
🔐 **安全加固**: 启用认证和HTTPS  
📧 **告警通知**: 配置邮件/Slack/钉钉通知  

---

## 常用命令

```bash
# 查看所有监控服务状态
docker-compose -f docker-compose.monitoring.yml ps

# 查看Prometheus日志
docker-compose -f docker-compose.monitoring.yml logs -f prometheus

# 查看Grafana日志
docker-compose -f docker-compose.monitoring.yml logs -f grafana

# 重启所有监控服务
docker-compose -f docker-compose.monitoring.yml restart

# 停止监控服务
docker-compose -f docker-compose.monitoring.yml down

# 清理所有数据（包括持久化数据）
docker-compose -f docker-compose.monitoring.yml down -v
```

---

## 验收清单

- [ ] Prometheus可以访问并显示指标
- [ ] Grafana可以登录并查看数据
- [ ] 健康检查端点正常响应
- [ ] 可以在Prometheus中执行查询
- [ ] 可以在Grafana中创建图表
- [ ] 告警规则正常加载
- [ ] 应用指标正常上报

---

**🎉 恭喜！您的监控系统已经就绪！**

现在您可以：
- 📊 实时监控应用性能
- 🚨 第一时间发现问题
- 📈 分析历史数据趋势
- 🔍 快速定位故障原因

---

**完成时间**: 2025年11月25日  
**总耗时**: 约5分钟  
**状态**: ✅ 监控系统已启动并运行

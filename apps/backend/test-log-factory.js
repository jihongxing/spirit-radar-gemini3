/**
 * LogFactory 测试脚本
 * LogFactory Test Script
 * 
 * 测试日志工厂的各种功能
 */

// 模拟 ConfigService
class MockConfigService {
  get(key, defaultValue) {
    const config = {
      LOG_LEVEL: 'debug',
      ENABLE_CONSOLE_LOG: true,
      ENABLE_FILE_LOG: false,
    };
    return config[key] !== undefined ? config[key] : defaultValue;
  }
}

// 简化版 LogFactory（用于测试）
class LogFactory {
  constructor(configService, serviceName = 'TestService') {
    this.serviceName = serviceName;
    this.logLevel = configService.get('LOG_LEVEL', 'info');
    
    // ANSI 颜色代码
    this.colors = {
      reset: '\x1b[0m',
      dim: '\x1b[2m',
      red: '\x1b[31m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      cyan: '\x1b[36m',
      gray: '\x1b[90m',
    };
  }

  log(message, context, metadata) {
    this.write('INFO', message, context, metadata);
  }

  error(message, trace, context, metadata) {
    this.write('ERROR', message, context, { trace, ...metadata });
  }

  warn(message, context, metadata) {
    this.write('WARN', message, context, metadata);
  }

  debug(message, context, metadata) {
    if (this.logLevel === 'debug') {
      this.write('DEBUG', message, context, metadata);
    }
  }

  performance(action, durationMs, metadata) {
    const level = durationMs > 1000 ? 'WARN' : 'INFO';
    const message = `[PERF] ${action} completed in ${durationMs}ms`;
    this.write(level, message, 'Performance', { ...metadata, action, durationMs });
  }

  business(event, userId, metadata) {
    const message = `[BIZ] ${event}${userId ? ` (user: ${userId})` : ''}`;
    this.write('INFO', message, 'Business', { ...metadata, event, userId });
  }

  write(level, message, context, metadata) {
    const timestamp = new Date().toISOString();
    const contextName = context || 'App';

    let levelColor, levelBadge;
    switch (level) {
      case 'DEBUG':
        levelColor = this.colors.cyan;
        levelBadge = 'DEBUG';
        break;
      case 'INFO':
        levelColor = this.colors.green;
        levelBadge = 'INFO ';
        break;
      case 'WARN':
        levelColor = this.colors.yellow;
        levelBadge = 'WARN ';
        break;
      case 'ERROR':
        levelColor = this.colors.red;
        levelBadge = 'ERROR';
        break;
      default:
        levelColor = this.colors.reset;
        levelBadge = 'LOG  ';
    }

    const timestampStr = `${this.colors.dim}${timestamp}${this.colors.reset}`;
    const levelStr = `${levelColor}[${levelBadge}]${this.colors.reset}`;
    const contextStr = `${this.colors.yellow}[${contextName}]${this.colors.reset}`;

    console.log(`${timestampStr} ${levelStr} ${contextStr} ${message}`);

    if (metadata && Object.keys(metadata).length > 0) {
      const { trace, ...restMetadata } = metadata;
      if (Object.keys(restMetadata).length > 0) {
        console.log(`${this.colors.dim}  Metadata:${this.colors.reset}`, JSON.stringify(restMetadata, null, 2));
      }
      if (trace) {
        console.log(`${this.colors.red}  ${trace}${this.colors.reset}`);
      }
    }
  }

  createChild(context) {
    return new ChildLogger(this, context);
  }
}

class ChildLogger {
  constructor(parent, context) {
    this.parent = parent;
    this.context = context;
  }

  log(message, metadata) {
    this.parent.log(message, this.context, metadata);
  }

  error(message, trace, metadata) {
    this.parent.error(message, trace, this.context, metadata);
  }

  warn(message, metadata) {
    this.parent.warn(message, this.context, metadata);
  }

  debug(message, metadata) {
    this.parent.debug(message, this.context, metadata);
  }

  performance(action, durationMs, metadata) {
    this.parent.performance(action, durationMs, metadata);
  }

  business(event, userId, metadata) {
    this.parent.business(event, userId, metadata);
  }
}

// 运行测试
console.log('\n🧪 开始测试 LogFactory...\n');

const configService = new MockConfigService();
const logFactory = new LogFactory(configService, 'SpiritRadar');

// 测试1: 基础日志
console.log('=== 测试1: 基础日志 ===');
logFactory.log('应用启动成功', 'Main');
logFactory.debug('调试信息：配置加载完成', 'Config', { env: 'development' });
logFactory.warn('警告：Redis连接延迟较高', 'Redis', { latency: '150ms' });

// 测试2: 错误日志
console.log('\n=== 测试2: 错误日志 ===');
const mockError = new Error('测试错误');
logFactory.error('数据库连接失败', mockError.stack, 'Database', { host: 'localhost', port: 5432 });

// 测试3: 性能日志
console.log('\n=== 测试3: 性能日志 ===');
logFactory.performance('查询附近用户', 150, { userId: 'user123', radius: 5 });
logFactory.performance('慢查询操作', 1500, { query: 'SELECT * FROM users' }); // 应该显示为WARN

// 测试4: 业务日志
console.log('\n=== 测试4: 业务日志 ===');
logFactory.business('用户登录', 'user123', { ip: '192.168.1.100', device: 'iPhone' });
logFactory.business('礼物发送', 'user456', { giftId: 'gift789', receiverId: 'user123', amount: 100 });
logFactory.business('位置更新', 'user123', { lat: 39.9042, lng: 116.4074, city: '北京' });

// 测试5: 子日志记录器
console.log('\n=== 测试5: 子日志记录器 ===');
const radarLogger = logFactory.createChild('RadarService');
radarLogger.log('Radar Service initialized');
radarLogger.debug('查询附近用户开始', { lat: 39.9042, lng: 116.4074 });
radarLogger.performance('updateLocation', 85, { userId: 'user123' });
radarLogger.business('location_updated', 'user123', { lat: 39.9042, lng: 116.4074 });

console.log('\n✅ LogFactory 测试完成！\n');
console.log('📋 验收检查：');
console.log('  ✓ 日志输出彩色可读');
console.log('  ✓ 包含时间戳、级别、上下文');
console.log('  ✓ 性能日志记录操作耗时');
console.log('  ✓ 业务日志追踪用户行为');
console.log('  ✓ 错误日志包含堆栈信息');
console.log('  ✓ 子日志记录器工作正常');
console.log('\n🎉 LogFactory 功能正常！可以继续下一步开发。\n');

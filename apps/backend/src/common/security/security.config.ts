/**
 * 安全配置
 * Security Configuration
 *
 * 全局安全设置和策略配置
 * Global security settings and policy configuration
 */

export const SecurityConfig = {
  /**
   * XSS防护配置
   * XSS Protection Configuration
   */
  xss: {
    enabled: true,
    // 危险HTML标签 (Dangerous HTML tags)
    dangerousTags: [
      'script',
      'iframe',
      'object',
      'embed',
      'applet',
      'meta',
      'link',
      'style',
      'base',
    ],
    // 危险属性 (Dangerous attributes)
    dangerousAttributes: [
      'onerror',
      'onload',
      'onclick',
      'onmouseover',
      'onfocus',
      'onblur',
      'onchange',
      'onsubmit',
      'javascript:',
      'vbscript:',
      'data:text/html',
    ],
  },

  /**
   * SQL注入防护配置
   * SQL Injection Protection Configuration
   */
  sqlInjection: {
    enabled: true,
    // SQL注入关键词 (SQL injection keywords)
    dangerousKeywords: [
      'DROP',
      'DELETE',
      'TRUNCATE',
      'UPDATE',
      'INSERT',
      'EXEC',
      'EXECUTE',
      'UNION',
      'SELECT',
      '--',
      ';--',
      '/*',
      '*/',
      'xp_',
      'sp_',
      'INFORMATION_SCHEMA',
      'SYSOBJECTS',
      'SYSCOLUMNS',
    ],
  },

  /**
   * CSRF防护配置
   * CSRF Protection Configuration
   */
  csrf: {
    enabled: true,
    // 安全的HTTP方法 (Safe HTTP methods)
    safeMethods: ['GET', 'HEAD', 'OPTIONS'],
    // CSRF Token有效期（秒）(CSRF token expiry in seconds)
    tokenExpiry: 3600,
    // CSRF Token长度 (CSRF token length)
    tokenLength: 32,
  },

  /**
   * 密码安全策略
   * Password Security Policy
   */
  password: {
    minLength: 6,
    maxLength: 20,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecialChar: false,
    // bcrypt加密轮数 (bcrypt salt rounds)
    saltRounds: 10,
  },

  /**
   * JWT配置
   * JWT Configuration
   */
  jwt: {
    expiresIn: '7d', // 7天有效期 (7 days validity)
    refreshExpiresIn: '30d', // 刷新Token 30天有效期 (Refresh token 30 days validity)
  },

  /**
   * 文件上传安全
   * File Upload Security
   */
  fileUpload: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/quicktime',
    ],
    allowedExtensions: [
      '.jpg',
      '.jpeg',
      '.png',
      '.gif',
      '.webp',
      '.mp4',
      '.mov',
    ],
    // 禁止的文件扩展名 (Forbidden file extensions)
    forbiddenExtensions: [
      '.exe',
      '.bat',
      '.cmd',
      '.sh',
      '.php',
      '.asp',
      '.aspx',
      '.jsp',
      '.js',
      '.html',
      '.htm',
    ],
  },

  /**
   * 内容长度限制
   * Content Length Limits
   */
  contentLimits: {
    nickname: { min: 2, max: 20 },
    bio: { min: 0, max: 200 },
    postContent: { min: 1, max: 2000 },
    commentContent: { min: 1, max: 500 },
  },

  /**
   * IP黑名单
   * IP Blacklist
   */
  ipBlacklist: {
    enabled: true,
    // 黑名单IP列表 (Blacklist IP list)
    ips: [
      // 示例: '192.168.1.100'
    ],
  },

  /**
   * 安全Headers配置
   * Security Headers Configuration
   */
  headers: {
    // 严格传输安全 (HTTP Strict Transport Security)
    hsts: {
      enabled: true,
      maxAge: 31536000, // 1年 (1 year)
      includeSubDomains: true,
      preload: true,
    },
    // 内容安全策略 (Content Security Policy)
    csp: {
      enabled: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
      },
    },
    // X-Frame-Options
    frameOptions: 'DENY',
    // X-Content-Type-Options
    contentTypeOptions: 'nosniff',
    // X-XSS-Protection
    xssProtection: '1; mode=block',
    // Referrer-Policy
    referrerPolicy: 'strict-origin-when-cross-origin',
  },

  /**
   * 日志记录配置
   * Logging Configuration
   */
  logging: {
    // 记录失败的登录尝试 (Log failed login attempts)
    logFailedLogin: true,
    // 记录敏感操作 (Log sensitive operations)
    logSensitiveOperations: true,
    // 记录安全事件 (Log security events)
    logSecurityEvents: true,
  },

  /**
   * 会话管理
   * Session Management
   */
  session: {
    // 会话超时（秒）(Session timeout in seconds)
    timeout: 1800, // 30分钟 (30 minutes)
    // 最大并发会话数 (Maximum concurrent sessions)
    maxConcurrent: 5,
    // 自动续期 (Automatic renewal)
    autoRenew: true,
  },
};

/**
 * 安全事件类型
 * Security Event Types
 */
export enum SecurityEventType {
  // 认证相关 (Authentication related)
  LOGIN_FAILED = 'LOGIN_FAILED',
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGOUT = 'LOGOUT',
  PASSWORD_CHANGED = 'PASSWORD_CHANGED',

  // 授权相关 (Authorization related)
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  PERMISSION_DENIED = 'PERMISSION_DENIED',

  // 攻击检测 (Attack detection)
  XSS_ATTEMPT = 'XSS_ATTEMPT',
  SQL_INJECTION_ATTEMPT = 'SQL_INJECTION_ATTEMPT',
  CSRF_TOKEN_INVALID = 'CSRF_TOKEN_INVALID',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',

  // 内容安全 (Content security)
  SENSITIVE_WORD_DETECTED = 'SENSITIVE_WORD_DETECTED',
  SPAM_DETECTED = 'SPAM_DETECTED',

  // 账号安全 (Account security)
  ACCOUNT_LOCKED = 'ACCOUNT_LOCKED',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
}

/**
 * 安全等级
 * Security Levels
 */
export enum SecurityLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

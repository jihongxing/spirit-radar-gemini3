/**
 * 输入消毒器
 * Input Sanitizer
 *
 * 清理和验证用户输入，防止XSS和SQL注入攻击
 * Clean and validate user input to prevent XSS and SQL injection attacks
 */

import { Injectable } from '@nestjs/common';
import { SecurityConfig } from './security.config';

@Injectable()
export class InputSanitizer {
  /**
   * XSS防护 - 清理HTML标签和危险属性
   * XSS Protection - Clean HTML tags and dangerous attributes
   */
  sanitizeHtml(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    let sanitized = input;

    // 移除危险的HTML标签 (Remove dangerous HTML tags)
    SecurityConfig.xss.dangerousTags.forEach((tag) => {
      const regex = new RegExp(`<${tag}[^>]*>.*?</${tag}>`, 'gi');
      sanitized = sanitized.replace(regex, '');

      // 移除自闭合标签 (Remove self-closing tags)
      const selfClosingRegex = new RegExp(`<${tag}[^>]*/>`, 'gi');
      sanitized = sanitized.replace(selfClosingRegex, '');
    });

    // 移除危险属性 (Remove dangerous attributes)
    SecurityConfig.xss.dangerousAttributes.forEach((attr) => {
      const regex = new RegExp(`${attr}\\s*=\\s*['"](.*?)['"]`, 'gi');
      sanitized = sanitized.replace(regex, '');
    });

    // 转义特殊字符 (Escape special characters)
    sanitized = this.escapeHtml(sanitized);

    return sanitized;
  }

  /**
   * 转义HTML特殊字符
   * Escape HTML special characters
   */
  escapeHtml(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    const htmlEscapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;',
      '/': '&#x2F;',
    };

    return input.replace(/[&<>"'/]/g, (char) => htmlEscapeMap[char] || char);
  }

  /**
   * 反转义HTML
   * Unescape HTML
   */
  unescapeHtml(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    const htmlUnescapeMap: Record<string, string> = {
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&quot;': '"',
      '&#x27;': "'",
      '&#x2F;': '/',
    };

    return input.replace(
      /&amp;|&lt;|&gt;|&quot;|&#x27;|&#x2F;/g,
      (entity) => htmlUnescapeMap[entity] || entity,
    );
  }

  /**
   * SQL注入防护 - 检测危险的SQL关键词
   * SQL Injection Protection - Detect dangerous SQL keywords
   */
  containsSqlInjection(input: string): boolean {
    if (!input || typeof input !== 'string') {
      return false;
    }

    const upperInput = input.toUpperCase();

    return SecurityConfig.sqlInjection.dangerousKeywords.some((keyword) =>
      upperInput.includes(keyword.toUpperCase()),
    );
  }

  /**
   * 清理SQL注入尝试
   * Clean SQL injection attempts
   */
  sanitizeSql(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    let sanitized = input;

    // 移除SQL注释 (Remove SQL comments)
    sanitized = sanitized.replace(/--.*$/gm, '');
    sanitized = sanitized.replace(/\/\*.*?\*\//g, '');

    // 移除多个空格 (Remove multiple spaces)
    sanitized = sanitized.replace(/\s+/g, ' ');

    // 移除危险字符 (Remove dangerous characters)
    sanitized = sanitized.replace(/[;'"\\]/g, '');

    return sanitized.trim();
  }

  /**
   * 验证URL安全性
   * Validate URL security
   */
  isValidUrl(url: string): boolean {
    if (!url || typeof url !== 'string') {
      return false;
    }

    try {
      const parsedUrl = new URL(url);

      // 只允许http和https协议 (Only allow http and https protocols)
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return false;
      }

      // 检查是否包含JavaScript伪协议 (Check for JavaScript pseudo-protocol)
      if (url.toLowerCase().includes('javascript:')) {
        return false;
      }

      // 检查是否包含data URL (Check for data URL)
      if (url.toLowerCase().startsWith('data:')) {
        return false;
      }

      return true;
    } catch {
      return false;
    }
  }

  /**
   * 清理文件名
   * Sanitize filename
   */
  sanitizeFilename(filename: string): string {
    if (!filename || typeof filename !== 'string') {
      return 'unnamed';
    }

    // 移除路径分隔符和特殊字符 (Remove path separators and special characters)
    let sanitized = filename.replace(/[\/\\:*?"<>|]/g, '_');

    // 移除开头的点（隐藏文件）(Remove leading dots (hidden files))
    sanitized = sanitized.replace(/^\.+/, '');

    // 限制长度 (Limit length)
    if (sanitized.length > 255) {
      const ext = sanitized.split('.').pop();
      const name = sanitized.substring(0, 240);
      sanitized = ext ? `${name}.${ext}` : name;
    }

    return sanitized || 'unnamed';
  }

  /**
   * 验证文件扩展名
   * Validate file extension
   */
  isValidFileExtension(filename: string): boolean {
    if (!filename || typeof filename !== 'string') {
      return false;
    }

    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));

    // 检查是否在禁止列表中 (Check if in forbidden list)
    if (SecurityConfig.fileUpload.forbiddenExtensions.includes(ext)) {
      return false;
    }

    // 检查是否在允许列表中 (Check if in allowed list)
    if (SecurityConfig.fileUpload.allowedExtensions.length > 0) {
      return SecurityConfig.fileUpload.allowedExtensions.includes(ext);
    }

    return true;
  }

  /**
   * 清理电话号码
   * Sanitize phone number
   */
  sanitizePhone(phone: string): string {
    if (!phone || typeof phone !== 'string') {
      return '';
    }

    // 只保留数字和+号 (Keep only numbers and + sign)
    return phone.replace(/[^\d+]/g, '');
  }

  /**
   * 清理邮箱地址
   * Sanitize email address
   */
  sanitizeEmail(email: string): string {
    if (!email || typeof email !== 'string') {
      return '';
    }

    // 转换为小写并去除空格 (Convert to lowercase and remove spaces)
    return email.toLowerCase().trim();
  }

  /**
   * 验证邮箱格式
   * Validate email format
   */
  isValidEmail(email: string): boolean {
    if (!email || typeof email !== 'string') {
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * 清理用户输入的文本内容
   * Sanitize user input text content
   */
  sanitizeText(text: string, maxLength?: number): string {
    if (!text || typeof text !== 'string') {
      return '';
    }

    let sanitized = text;

    // XSS防护 (XSS protection)
    sanitized = this.sanitizeHtml(sanitized);

    // SQL注入防护 (SQL injection protection)
    if (this.containsSqlInjection(sanitized)) {
      sanitized = this.sanitizeSql(sanitized);
    }

    // 去除首尾空白 (Trim whitespace)
    sanitized = sanitized.trim();

    // 限制长度 (Limit length)
    if (maxLength && sanitized.length > maxLength) {
      sanitized = sanitized.substring(0, maxLength);
    }

    // 移除控制字符 (Remove control characters)
    sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, '');

    return sanitized;
  }

  /**
   * 深度清理对象中的所有字符串字段
   * Deep sanitize all string fields in an object
   */
  sanitizeObject<T>(obj: T): T {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    const sanitized = { ...obj } as any;

    Object.keys(sanitized).forEach((key) => {
      const value = sanitized[key];

      if (typeof value === 'string') {
        sanitized[key] = this.sanitizeText(value);
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = this.sanitizeObject(value);
      }
    });

    return sanitized as T;
  }

  /**
   * 验证密码强度
   * Validate password strength
   */
  validatePasswordStrength(password: string): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!password || typeof password !== 'string') {
      errors.push('密码不能为空');
      return { valid: false, errors };
    }

    const config = SecurityConfig.password;

    if (password.length < config.minLength) {
      errors.push(`密码长度至少${config.minLength}个字符`);
    }

    if (password.length > config.maxLength) {
      errors.push(`密码长度最多${config.maxLength}个字符`);
    }

    if (config.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('密码必须包含至少一个大写字母');
    }

    if (config.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('密码必须包含至少一个小写字母');
    }

    if (config.requireNumber && !/\d/.test(password)) {
      errors.push('密码必须包含至少一个数字');
    }

    if (config.requireSpecialChar && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('密码必须包含至少一个特殊字符');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

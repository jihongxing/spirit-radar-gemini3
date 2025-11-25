import { Injectable } from '@nestjs/common';
import { validate, ValidationError } from 'class-validator';
import { LogFactory } from './LogFactory';
import { ExceptionFactory } from './ExceptionFactory';

/**
 * 验证工厂类 - 统一数据验证
 * Validator Factory - Unified data validation
 *
 * 功能 (Features):
 * 1. DTO自动验证 (Automatic DTO validation)
 * 2. 常用格式验证 (Common format validation)
 * 3. 业务规则验证 (Business rule validation)
 * 4. 自动抛出标准化异常 (Automatic standardized exception throwing)
 *
 * 使用示例 (Usage Example):
 * ```typescript
 * constructor(private readonly validatorFactory: ValidatorFactory) {}
 *
 * // DTO验证
 * await this.validatorFactory.validateDto(dto);
 *
 * // 手机号验证
 * if (!this.validatorFactory.validatePhone(phone)) {
 *   throw this.exceptionFactory.invalidPhoneNumber(phone);
 * }
 *
 * // 坐标验证
 * this.validatorFactory.validateCoordinatesOrThrow(lat, lng);
 * ```
 */
@Injectable()
export class ValidatorFactory {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly logFactory: LogFactory,
    private readonly exceptionFactory: ExceptionFactory,
  ) {
    this.logger = this.logFactory.createChild('ValidatorFactory');
  }

  /**
   * 验证DTO对象（使用class-validator）
   * Validate DTO object (using class-validator)
   *
   * @param dto - 需要验证的DTO对象 (DTO object to validate)
   * @throws BusinessException - 验证失败时抛出异常 (Throws exception when validation fails)
   *
   * @example
   * await this.validatorFactory.validateDto(updateLocationDto);
   */
  async validateDto(dto: object): Promise<void> {
    const errors = await validate(dto);

    if (errors.length > 0) {
      const errorMessages = this.formatValidationErrors(errors);
      this.logger.warn('DTO validation failed', { errors: errorMessages });
      throw this.exceptionFactory.validationError(errorMessages);
    }
  }

  /**
   * 格式化验证错误消息
   * Format validation error messages
   */
  private formatValidationErrors(errors: ValidationError[]): string[] {
    const messages: string[] = [];

    errors.forEach((error) => {
      if (error.constraints) {
        Object.values(error.constraints).forEach((message) => {
          messages.push(message);
        });
      }

      // 递归处理嵌套验证错误 (Recursively handle nested validation errors)
      if (error.children && error.children.length > 0) {
        const childMessages = this.formatValidationErrors(error.children);
        messages.push(...childMessages);
      }
    });

    return messages;
  }

  // ==================== 手机号验证 (Phone validation) ====================

  /**
   * 验证手机号格式（中国大陆）
   * Validate phone number format (China mainland)
   *
   * @param phone - 手机号 (Phone number)
   * @returns 是否有效 (Whether valid)
   *
   * @example
   * if (this.validatorFactory.validatePhone('13800138000')) {
   *   console.log('Valid phone number');
   * }
   */
  validatePhone(phone: string): boolean {
    if (!phone || typeof phone !== 'string') {
      return false;
    }

    // 中国大陆手机号规则：1开头，第二位3-9，共11位数字
    // China mainland phone rule: starts with 1, second digit 3-9, 11 digits total
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  }

  /**
   * 验证手机号，不通过则抛出异常
   * Validate phone number, throw exception if invalid
   *
   * @param phone - 手机号 (Phone number)
   * @throws BusinessException - 验证失败时抛出 (Throws when validation fails)
   */
  validatePhoneOrThrow(phone: string): void {
    if (!this.validatePhone(phone)) {
      this.logger.warn(`Invalid phone number: ${phone}`);
      throw this.exceptionFactory.invalidPhoneNumber(phone);
    }
  }

  // ==================== 邮箱验证 (Email validation) ====================

  /**
   * 验证邮箱格式
   * Validate email format
   *
   * @param email - 邮箱地址 (Email address)
   * @returns 是否有效 (Whether valid)
   *
   * @example
   * if (this.validatorFactory.validateEmail('user@example.com')) {
   *   console.log('Valid email');
   * }
   */
  validateEmail(email: string): boolean {
    if (!email || typeof email !== 'string') {
      return false;
    }

    // 邮箱正则表达式 (Email regex)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * 验证邮箱，不通过则抛出异常
   * Validate email, throw exception if invalid
   */
  validateEmailOrThrow(email: string): void {
    if (!this.validateEmail(email)) {
      this.logger.warn(`Invalid email: ${email}`);
      throw this.exceptionFactory.invalidParameter(
        'email',
        'Invalid email format',
      );
    }
  }

  // ==================== 坐标验证 (Coordinates validation) ====================

  /**
   * 验证地理坐标
   * Validate geographic coordinates
   *
   * @param lat - 纬度 (Latitude) -90 to 90
   * @param lng - 经度 (Longitude) -180 to 180
   * @returns 是否有效 (Whether valid)
   *
   * @example
   * if (this.validatorFactory.validateCoordinates(39.9042, 116.4074)) {
   *   console.log('Valid coordinates');
   * }
   */
  validateCoordinates(lat: number, lng: number): boolean {
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return false;
    }

    if (isNaN(lat) || isNaN(lng)) {
      return false;
    }

    // 纬度范围: -90 到 90 (Latitude range: -90 to 90)
    // 经度范围: -180 到 180 (Longitude range: -180 to 180)
    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  }

  /**
   * 验证坐标，不通过则抛出异常
   * Validate coordinates, throw exception if invalid
   */
  validateCoordinatesOrThrow(lat: number, lng: number): void {
    if (!this.validateCoordinates(lat, lng)) {
      this.logger.warn(`Invalid coordinates: lat=${lat}, lng=${lng}`);
      throw this.exceptionFactory.invalidCoordinates(lat, lng);
    }
  }

  // ==================== UUID验证 (UUID validation) ====================

  /**
   * 验证UUID格式
   * Validate UUID format
   *
   * @param id - UUID字符串 (UUID string)
   * @returns 是否有效 (Whether valid)
   *
   * @example
   * if (this.validatorFactory.validateUUID('550e8400-e29b-41d4-a716-446655440000')) {
   *   console.log('Valid UUID');
   * }
   */
  validateUUID(id: string): boolean {
    if (!id || typeof id !== 'string') {
      return false;
    }

    // UUID v4 格式 (UUID v4 format)
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  /**
   * 验证UUID，不通过则抛出异常
   * Validate UUID, throw exception if invalid
   */
  validateUUIDOrThrow(id: string, paramName = 'id'): void {
    if (!this.validateUUID(id)) {
      this.logger.warn(`Invalid UUID: ${id}`);
      throw this.exceptionFactory.invalidParameter(
        paramName,
        'Invalid UUID format',
      );
    }
  }

  // ==================== 数字范围验证 (Number range validation) ====================

  /**
   * 验证数字是否在指定范围内
   * Validate if number is within specified range
   *
   * @param value - 数值 (Value)
   * @param min - 最小值 (Minimum value)
   * @param max - 最大值 (Maximum value)
   * @returns 是否有效 (Whether valid)
   *
   * @example
   * if (this.validatorFactory.validateNumberRange(50, 0, 100)) {
   *   console.log('Valid range');
   * }
   */
  validateNumberRange(value: number, min: number, max: number): boolean {
    if (typeof value !== 'number' || isNaN(value)) {
      return false;
    }

    return value >= min && value <= max;
  }

  /**
   * 验证数字范围，不通过则抛出异常
   * Validate number range, throw exception if invalid
   */
  validateNumberRangeOrThrow(
    value: number,
    min: number,
    max: number,
    paramName = 'value',
  ): void {
    if (!this.validateNumberRange(value, min, max)) {
      this.logger.warn(
        `Invalid number range: ${paramName}=${value}, expected ${min}-${max}`,
      );
      throw this.exceptionFactory.invalidParameter(
        paramName,
        `Value must be between ${min} and ${max}`,
      );
    }
  }

  // ==================== 字符串长度验证 (String length validation) ====================

  /**
   * 验证字符串长度
   * Validate string length
   *
   * @param str - 字符串 (String)
   * @param minLength - 最小长度 (Minimum length)
   * @param maxLength - 最大长度 (Maximum length)
   * @returns 是否有效 (Whether valid)
   */
  validateStringLength(
    str: string,
    minLength: number,
    maxLength: number,
  ): boolean {
    if (!str || typeof str !== 'string') {
      return false;
    }

    const length = str.length;
    return length >= minLength && length <= maxLength;
  }

  /**
   * 验证字符串长度，不通过则抛出异常
   * Validate string length, throw exception if invalid
   */
  validateStringLengthOrThrow(
    str: string,
    minLength: number,
    maxLength: number,
    paramName = 'string',
  ): void {
    if (!this.validateStringLength(str, minLength, maxLength)) {
      this.logger.warn(
        `Invalid string length: ${paramName}, length=${str?.length || 0}, expected ${minLength}-${maxLength}`,
      );
      throw this.exceptionFactory.invalidParameter(
        paramName,
        `Length must be between ${minLength} and ${maxLength} characters`,
      );
    }
  }

  // ==================== 枚举值验证 (Enum validation) ====================

  /**
   * 验证值是否在枚举中
   * Validate if value is in enum
   *
   * @param value - 值 (Value)
   * @param enumObj - 枚举对象 (Enum object)
   * @returns 是否有效 (Whether valid)
   *
   * @example
   * enum Gender { MALE = 'male', FEMALE = 'female' }
   * if (this.validatorFactory.validateEnum('male', Gender)) {
   *   console.log('Valid enum value');
   * }
   */
  validateEnum(value: any, enumObj: object): boolean {
    return Object.values(enumObj).includes(value);
  }

  /**
   * 验证枚举值，不通过则抛出异常
   * Validate enum value, throw exception if invalid
   */
  validateEnumOrThrow(value: any, enumObj: object, paramName = 'value'): void {
    if (!this.validateEnum(value, enumObj)) {
      const validValues = Object.values(enumObj).join(', ');
      this.logger.warn(
        `Invalid enum value: ${paramName}=${value}, valid values: ${validValues}`,
      );
      throw this.exceptionFactory.invalidParameter(
        paramName,
        `Value must be one of: ${validValues}`,
      );
    }
  }

  // ==================== 数组验证 (Array validation) ====================

  /**
   * 验证数组是否为空
   * Validate if array is not empty
   *
   * @param arr - 数组 (Array)
   * @returns 是否非空 (Whether not empty)
   */
  validateArrayNotEmpty(arr: any[]): boolean {
    return Array.isArray(arr) && arr.length > 0;
  }

  /**
   * 验证数组非空，不通过则抛出异常
   * Validate array not empty, throw exception if invalid
   */
  validateArrayNotEmptyOrThrow(arr: any[], paramName = 'array'): void {
    if (!this.validateArrayNotEmpty(arr)) {
      this.logger.warn(`Empty array: ${paramName}`);
      throw this.exceptionFactory.invalidParameter(
        paramName,
        'Array cannot be empty',
      );
    }
  }

  /**
   * 验证数组长度
   * Validate array length
   */
  validateArrayLength(
    arr: any[],
    minLength: number,
    maxLength: number,
  ): boolean {
    if (!Array.isArray(arr)) {
      return false;
    }

    return arr.length >= minLength && arr.length <= maxLength;
  }

  /**
   * 验证数组长度，不通过则抛出异常
   * Validate array length, throw exception if invalid
   */
  validateArrayLengthOrThrow(
    arr: any[],
    minLength: number,
    maxLength: number,
    paramName = 'array',
  ): void {
    if (!this.validateArrayLength(arr, minLength, maxLength)) {
      this.logger.warn(
        `Invalid array length: ${paramName}, length=${arr?.length || 0}, expected ${minLength}-${maxLength}`,
      );
      throw this.exceptionFactory.invalidParameter(
        paramName,
        `Array length must be between ${minLength} and ${maxLength}`,
      );
    }
  }

  // ==================== 日期验证 (Date validation) ====================

  /**
   * 验证日期是否有效
   * Validate if date is valid
   *
   * @param date - 日期字符串或Date对象 (Date string or Date object)
   * @returns 是否有效 (Whether valid)
   */
  validateDate(date: string | Date): boolean {
    if (!date) {
      return false;
    }

    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj instanceof Date && !isNaN(dateObj.getTime());
  }

  /**
   * 验证日期是否在指定范围内
   * Validate if date is within specified range
   */
  validateDateRange(date: Date, minDate: Date, maxDate: Date): boolean {
    if (!this.validateDate(date)) {
      return false;
    }

    return date >= minDate && date <= maxDate;
  }

  /**
   * 验证年龄是否在合法范围（基于出生年份）
   * Validate if age is within legal range (based on birth year)
   *
   * @param birthYear - 出生年份 (Birth year)
   * @param minAge - 最小年龄 (Minimum age, default 18)
   * @param maxAge - 最大年龄 (Maximum age, default 100)
   * @returns 是否有效 (Whether valid)
   */
  validateAge(birthYear: number, minAge = 18, maxAge = 100): boolean {
    const currentYear = new Date().getFullYear();
    const age = currentYear - birthYear;

    return age >= minAge && age <= maxAge;
  }

  /**
   * 验证年龄，不通过则抛出异常
   * Validate age, throw exception if invalid
   */
  validateAgeOrThrow(birthYear: number, minAge = 18, maxAge = 100): void {
    if (!this.validateAge(birthYear, minAge, maxAge)) {
      const currentYear = new Date().getFullYear();
      const age = currentYear - birthYear;
      this.logger.warn(
        `Invalid age: birthYear=${birthYear}, age=${age}, expected ${minAge}-${maxAge}`,
      );
      throw this.exceptionFactory.invalidParameter(
        'birthYear',
        `Age must be between ${minAge} and ${maxAge} years old`,
      );
    }
  }

  // ==================== URL验证 (URL validation) ====================

  /**
   * 验证URL格式
   * Validate URL format
   *
   * @param url - URL字符串 (URL string)
   * @returns 是否有效 (Whether valid)
   */
  validateURL(url: string): boolean {
    if (!url || typeof url !== 'string') {
      return false;
    }

    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 验证URL，不通过则抛出异常
   * Validate URL, throw exception if invalid
   */
  validateURLOrThrow(url: string, paramName = 'url'): void {
    if (!this.validateURL(url)) {
      this.logger.warn(`Invalid URL: ${url}`);
      throw this.exceptionFactory.invalidParameter(
        paramName,
        'Invalid URL format',
      );
    }
  }

  // ==================== 业务规则验证 (Business rule validation) ====================

  /**
   * 验证用户昵称格式
   * Validate user nickname format
   *
   * @param nickname - 昵称 (Nickname)
   * @returns 是否有效 (Whether valid)
   *
   * 规则：2-20个字符，只允许中文、英文、数字、下划线
   * Rule: 2-20 characters, only Chinese, English, numbers, underscores allowed
   */
  validateNickname(nickname: string): boolean {
    if (!nickname || typeof nickname !== 'string') {
      return false;
    }

    // 长度检查 (Length check)
    if (nickname.length < 2 || nickname.length > 20) {
      return false;
    }

    // 格式检查：中文、英文、数字、下划线 (Format check)
    const nicknameRegex = /^[\u4e00-\u9fa5a-zA-Z0-9_]+$/;
    return nicknameRegex.test(nickname);
  }

  /**
   * 验证用户昵称，不通过则抛出异常
   * Validate nickname, throw exception if invalid
   */
  validateNicknameOrThrow(nickname: string): void {
    if (!this.validateNickname(nickname)) {
      this.logger.warn(`Invalid nickname: ${nickname}`);
      throw this.exceptionFactory.invalidParameter(
        'nickname',
        'Nickname must be 2-20 characters, only Chinese, English, numbers, underscores allowed',
      );
    }
  }

  /**
   * 验证密码强度
   * Validate password strength
   *
   * @param password - 密码 (Password)
   * @returns 是否有效 (Whether valid)
   *
   * 规则：至少8个字符，包含字母和数字
   * Rule: At least 8 characters, contains letters and numbers
   */
  validatePassword(password: string): boolean {
    if (!password || typeof password !== 'string') {
      return false;
    }

    // 长度至少8位 (Length at least 8)
    if (password.length < 8) {
      return false;
    }

    // 必须包含字母和数字 (Must contain letters and numbers)
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);

    return hasLetter && hasNumber;
  }

  /**
   * 验证密码，不通过则抛出异常
   * Validate password, throw exception if invalid
   */
  validatePasswordOrThrow(password: string): void {
    if (!this.validatePassword(password)) {
      this.logger.warn('Invalid password format');
      throw this.exceptionFactory.invalidParameter(
        'password',
        'Password must be at least 8 characters and contain both letters and numbers',
      );
    }
  }
}

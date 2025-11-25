/**
 * 用户登录DTO
 * User Login DTO
 */

import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  /**
   * 手机号 (Phone number)
   */
  @IsString()
  @IsNotEmpty({ message: '手机号不能为空' })
  phone: string;

  /**
   * 密码 (Password)
   */
  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  password: string;
}

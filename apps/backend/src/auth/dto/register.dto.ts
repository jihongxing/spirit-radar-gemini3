/**
 * 用户注册DTO
 * User Registration DTO
 */

import {
  IsString,
  IsNotEmpty,
  MinLength,
  Matches,
  MaxLength,
} from 'class-validator';

export class RegisterDto {
  /**
   * 手机号 (Phone number)
   */
  @IsString()
  @IsNotEmpty({ message: '手机号不能为空' })
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone: string;

  /**
   * 密码 (Password)
   * 必须包含大小写字母和数字，长度8-20位
   */
  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码长度至少6位' })
  @MaxLength(20, { message: '密码长度最多20位' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/, {
    message: '密码必须包含大小写字母和数字',
  })
  password: string;

  /**
   * 昵称 (Nickname)
   */
  @IsString()
  @IsNotEmpty({ message: '昵称不能为空' })
  @MinLength(2, { message: '昵称长度至少2位' })
  @MaxLength(20, { message: '昵称长度最多20位' })
  nickname: string;
}

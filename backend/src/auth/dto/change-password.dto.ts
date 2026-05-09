import { IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString({ message: '旧密码必须是字符串' })
  @MinLength(6, { message: '旧密码至少 6 位' })
  oldPassword!: string;

  @IsString({ message: '新密码必须是字符串' })
  @MinLength(6, { message: '新密码至少 6 位' })
  newPassword!: string;
}


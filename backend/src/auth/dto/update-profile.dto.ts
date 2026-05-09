import { IsEmail, IsOptional, IsString, Length } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString({ message: '姓名必须是字符串' })
  @Length(2, 20, { message: '姓名长度需在 2 到 20 位之间' })
  name?: string;

  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string | null;

  @IsOptional()
  @IsString({ message: '手机号必须是字符串' })
  phone?: string | null;

  @IsOptional()
  @IsString({ message: '头像地址必须是字符串' })
  avatarUrl?: string | null;
}


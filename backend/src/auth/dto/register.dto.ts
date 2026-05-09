import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../common/app-enums';

export class RegisterDto {
  @IsString({ message: '用户名必须是字符串' })
  @Length(4, 32, { message: '用户名长度需在 4 到 32 位之间' })
  username!: string;

  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码至少 6 位' })
  password!: string;

  @IsString({ message: '姓名必须是字符串' })
  @Length(2, 20, { message: '姓名长度需在 2 到 20 位之间' })
  name!: string;

  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string | null;

  @IsOptional()
  @IsString({ message: '手机号必须是字符串' })
  phone?: string | null;

  @IsOptional()
  @IsString({ message: '职位必须是字符串' })
  position?: string | null;

  @IsOptional()
  departmentId?: number | null;

  @IsOptional()
  @IsEnum(UserRole, { message: '角色类型不正确' })
  role?: UserRole;
}


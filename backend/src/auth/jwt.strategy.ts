import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { PrismaService } from '../prisma/prisma.service';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserStatus } from '../common/app-enums';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') ?? 'dev-secret',
    });
  }

  async validate(payload: { sub: string; role: string }) {
    const userId = Number(payload.sub);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { department: true, employee: true },
    });
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('登录已过期，请重新登录');
    }
    return {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      departmentId: user.departmentId,
      departmentName: user.department?.name ?? null,
      employeeId: user.employee?.id ?? null,
      employeeNo: user.employee?.employeeNo ?? null,
      avatarUrl: user.avatarUrl ?? null,
      email: user.email ?? null,
      phone: user.phone ?? null,
    };
  }
}


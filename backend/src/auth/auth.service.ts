import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import {
  CandidateStatus,
  GrowthPlanStatus,
  FeedbackType,
  ReviewStatus,
  TaskStatus,
  UserRole,
  UserStatus,
  TrainingStatus,
} from '../common/app-enums';
import { createSignature, hashPassword, secureSeedHash, verifyPassword } from '../common/password';
import { BusinessException } from '../common/business.exception';

type TokenUser = {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  departmentId: number | null;
  departmentName: string | null;
  employeeId: number | null;
  employeeNo: string | null;
  avatarUrl: string | null;
  email: string | null;
  phone: string | null;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async ensureBootstrapAccounts() {
    const departments = [
      {
        code: 'HR',
        name: '人力资源中心',
        description: '负责员工成长档案、绩效周期和培训体系运营',
      },
      {
        code: 'RND',
        name: '产品研发中心',
        description: '负责核心产品研发、技术交付和工程质量',
      },
      {
        code: 'CS',
        name: '客户成功部',
        description: '负责重点客户运营、服务体验和续约增长',
      },
      {
        code: 'OPS',
        name: '运营管理部',
        description: '负责流程治理、数据运营和跨部门协同',
      },
    ] as const;

    const departmentMap = new Map<string, number>();
    for (const item of departments) {
      const department = await this.prisma.department.upsert({
        where: { code: item.code },
        update: {
          name: item.name,
          description: item.description,
        },
        create: {
          code: item.code,
          name: item.name,
          description: item.description,
        },
      });
      departmentMap.set(item.code, department.id);
    }

    const bootstrapUsers = [
      {
        username: 'admin',
        name: '系统管理员',
        role: UserRole.SYSTEM_ADMIN,
        email: 'admin@company.com',
        phone: '13800000001',
        departmentId: null,
        employee: null,
      },
      {
        username: 'hr',
        name: 'HR 管理员',
        role: UserRole.HR_ADMIN,
        email: 'hr@company.com',
        phone: '13800000002',
        departmentId: departmentMap.get('HR') ?? 1,
        employee: {
          employeeNo: 'EMP-0002',
          position: 'HRBP',
          growthPlanStatus: GrowthPlanStatus.CONFIRMED,
        },
      },
      {
        username: 'leader',
        name: '部门主管',
        role: UserRole.DEPARTMENT_HEAD,
        email: 'leader@company.com',
        phone: '13800000003',
        departmentId: departmentMap.get('RND') ?? 2,
        employee: {
          employeeNo: 'EMP-0003',
          position: '研发主管',
          growthPlanStatus: GrowthPlanStatus.CONFIRMED,
        },
      },
      {
        username: 'employee1',
        name: '普通员工',
        role: UserRole.EMPLOYEE,
        email: 'employee1@company.com',
        phone: '13800000004',
        departmentId: departmentMap.get('RND') ?? 2,
        employee: {
          employeeNo: 'EMP-0004',
          position: '高级前端工程师',
          growthPlanStatus: GrowthPlanStatus.RECEIVED,
        },
      },
      {
        username: 'employee2',
        name: '林沐',
        role: UserRole.EMPLOYEE,
        email: 'linmu@company.com',
        phone: '13800000005',
        departmentId: departmentMap.get('CS') ?? 3,
        employee: {
          employeeNo: 'EMP-0005',
          position: '客户成功经理',
          growthPlanStatus: GrowthPlanStatus.PENDING_CONFIRMATION,
        },
      },
    ] as const;

    const userMap = new Map<string, { id: number; departmentId: number | null }>();
    for (const item of bootstrapUsers) {
      const user = await this.prisma.user.upsert({
        where: { username: item.username },
        update: {
          name: item.name,
          role: item.role,
          status: UserStatus.ACTIVE,
          email: item.email,
          phone: item.phone,
          departmentId: item.departmentId,
          passwordHash: secureSeedHash('123456'),
        },
        create: {
          username: item.username,
          name: item.name,
          role: item.role,
          status: UserStatus.ACTIVE,
          email: item.email,
          phone: item.phone,
          departmentId: item.departmentId,
          passwordHash: secureSeedHash('123456'),
        },
      });
      userMap.set(item.username, {
        id: user.id,
        departmentId: user.departmentId ?? null,
      });

      if (item.employee) {
        await this.prisma.employee.upsert({
          where: { userId: user.id },
          update: {
            name: item.name,
            departmentId: item.departmentId ?? undefined,
            position: item.employee.position,
            growthPlanStatus: item.employee.growthPlanStatus,
            growthPlan: '围绕管理协同、绩效辅导、关键项目推进进行提升',
            capabilityTags: ['协同', '交付', '专业度'],
          },
          create: {
            userId: user.id,
            employeeNo: item.employee.employeeNo,
            name: item.name,
            departmentId: item.departmentId ?? 1,
            position: item.employee.position,
            growthPlanStatus: item.employee.growthPlanStatus,
            growthPlan: '围绕管理协同、绩效辅导、关键项目推进进行提升',
            capabilityTags: ['协同', '交付', '专业度'],
            trainingHours: 18,
            performanceSummary: '基础能力稳定，具备持续成长潜力',
          },
        });
      }
    }

    const hrUserId = userMap.get('hr')?.id;
    const leaderUserId = userMap.get('leader')?.id;
    if (hrUserId) {
      await this.prisma.department.update({
        where: { code: 'HR' },
        data: { managerUserId: hrUserId },
      });
    }
    if (leaderUserId) {
      await this.prisma.department.update({
        where: { code: 'RND' },
        data: { managerUserId: leaderUserId },
      });
    }

    const employee = await this.prisma.employee.findUnique({
      where: { userId: userMap.get('employee1')?.id ?? -1 },
    });
    const hrEmployee = await this.prisma.employee.findUnique({
      where: { userId: userMap.get('hr')?.id ?? -1 },
    });
    const leaderEmployee = await this.prisma.employee.findUnique({
      where: { userId: userMap.get('leader')?.id ?? -1 },
    });
    const employee2 = await this.prisma.employee.findFirst({
      where: { employeeNo: 'EMP-0005' },
    });

    if ((await this.prisma.performanceReview.count()) === 0 && employee && hrEmployee && leaderEmployee && hrUserId && leaderUserId) {
      await this.prisma.performanceReview.createMany({
        data: [
          {
            employeeId: employee.id,
            reviewerId: leaderUserId,
            reviewMonth: '2026-04',
            score: 88,
            dimensionScores: { '目标完成': 90, '协同沟通': 84, '专业成长': 90 },
            status: ReviewStatus.COMPLETED,
            suggestion: '继续承担体验专项，并加强方案沉淀。',
            reviewDate: new Date('2026-04-28'),
          },
          {
            employeeId: hrEmployee.id,
            reviewerId: hrUserId,
            reviewMonth: '2026-04',
            score: 91,
            dimensionScores: { '目标完成': 92, '团队管理': 90, '人才培养': 88 },
            status: ReviewStatus.COMPLETED,
            suggestion: '继续推进研发梯队建设。',
            reviewDate: new Date('2026-04-27'),
          },
          {
            employeeId: employee.id,
            reviewerId: hrUserId,
            reviewMonth: '2026-05',
            score: 0,
            dimensionScores: { '目标完成': 0, '客户经营': 0, '复盘质量': 0 },
            status: ReviewStatus.PENDING,
            suggestion: '待完成本周期评估。',
          },
        ],
      });
    }

    if ((await this.prisma.trainingRecord.count()) === 0 && employee && hrUserId && leaderUserId) {
      await this.prisma.trainingRecord.createMany({
        data: [
          {
            employeeId: employee.id,
            title: '高绩效目标拆解工作坊',
            provider: '企业内训学院',
            status: TrainingStatus.COMPLETED,
            score: 94,
            hours: 8,
            completedAt: new Date('2026-04-12'),
            resultSummary: '将目标拆解方法用于前端体验专项，提升计划可执行性。',
            certificateNo: 'TR-20260412-003',
            createdById: hrUserId,
          },
          {
            employeeId: employee.id,
            title: '复杂前端工程质量实践',
            provider: '技术学院',
            status: TrainingStatus.COMPLETED,
            score: 91,
            hours: 10,
            completedAt: new Date('2026-04-22'),
            resultSummary: '补充工程质量治理方法，形成组件质量检查清单。',
            certificateNo: 'TR-20260422-003',
            createdById: leaderUserId,
          },
          {
            employeeId: employee.id,
            title: '关键客户复盘训练营',
            provider: '客户成功学院',
            status: TrainingStatus.IN_PROGRESS,
            score: null,
            hours: 6,
            resultSummary: '课程进行中，计划形成续约复盘模板。',
            createdById: hrUserId,
          },
        ],
      });
    }

    if ((await this.prisma.promotionCandidate.count()) === 0 && employee && leaderUserId) {
      await this.prisma.promotionCandidate.create({
        data: {
          employeeId: employee.id,
          departmentId: employee.departmentId,
          status: CandidateStatus.OBSERVING,
          observedSince: new Date('2026-04-01'),
          reviewedById: leaderUserId,
          observationReason: '连续两个周期承担关键项目，技术方案和协同表现稳定。',
          capabilityTags: ['项目牵引', '技术影响力', '体验优化'],
          suggestion: '建议观察一个完整绩效周期后进入晋升评审。',
        },
      });
    }

    if ((await this.prisma.feedbackLog.count()) === 0 && employee && hrUserId && leaderUserId) {
      await this.prisma.feedbackLog.createMany({
        data: [
          {
            employeeId: employee.id,
            sourceUserId: leaderUserId,
            type: FeedbackType.POSITIVE,
            content: '在体验专项中主动协调设计与后端团队，推动交付节奏稳定。',
            followUpAction: '纳入本周期绩效参考。',
          },
          {
            employeeId: employee.id,
            sourceUserId: hrUserId,
            type: FeedbackType.IMPROVEMENT,
            content: '客户复盘材料缺少数据化支撑，需要补充关键指标。',
            followUpAction: '下次周会前提交标准化复盘模板。',
          },
        ],
      });
    }

    if ((await this.prisma.goalTask.count()) === 0 && employee && employee2 && hrUserId && leaderUserId) {
      await this.prisma.goalTask.createMany({
        data: [
          {
            employeeId: employee.id,
            assignedById: leaderUserId,
            title: '完成前端体验优化专项复盘',
            category: '成长计划',
            priority: '高',
            progress: 65,
            status: TaskStatus.IN_PROGRESS,
            dueDate: new Date('2026-05-25'),
            description: '输出体验问题库、组件治理清单和复盘报告。',
          },
          {
            employeeId: employee2.id,
            assignedById: hrUserId,
            title: '沉淀重点客户续约复盘模板',
            category: '能力提升',
            priority: '中',
            progress: 30,
            status: TaskStatus.IN_PROGRESS,
            dueDate: new Date('2026-05-30'),
            description: '结合最近三家客户案例沉淀复用模板。',
          },
        ],
      });
    }

    if ((await this.prisma.auditLog.count()) === 0 && employee && hrUserId && leaderUserId) {
      await this.prisma.auditLog.createMany({
        data: [
          {
            actorUserId: hrUserId,
            entityType: 'Employee',
            entityId: employee.id,
            action: 'CREATE',
            message: 'HR 完成员工成长档案建档',
            signature: createSignature('Employee:CREATE:' + employee.id),
          },
          {
            actorUserId: leaderUserId,
            entityType: 'PerformanceReview',
            entityId: 1,
            action: 'CREATE',
            message: '部门主管完成周期绩效评分',
            signature: createSignature('PerformanceReview:CREATE:1'),
          },
          {
            actorUserId: hrUserId,
            entityType: 'TrainingRecord',
            entityId: 1,
            action: 'CREATE',
            message: '培训成果已沉淀为能力标签',
            signature: createSignature('TrainingRecord:CREATE:1'),
          },
        ],
      });
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
      include: { department: true, employee: true },
    });
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('用户名或密码错误');
    }
    if (!verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('用户名或密码错误');
    }
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    return this.createAuthPayload(user as any);
  }

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { username: dto.username } });
    if (exists) {
      throw new ConflictException('用户名已存在');
    }

    const departmentId = dto.departmentId ?? 2;
    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        name: dto.name,
        email: dto.email || null,
        phone: dto.phone || null,
        passwordHash: hashPassword(dto.password),
        role: dto.role ?? UserRole.EMPLOYEE,
        status: UserStatus.ACTIVE,
        departmentId,
      },
    });

    const employee = await this.prisma.employee.create({
      data: {
        userId: user.id,
        employeeNo: `EMP-${String(1000 + user.id).padStart(4, '0')}`,
        name: dto.name,
        position: dto.position ?? '待定',
        departmentId,
        growthPlanStatus: GrowthPlanStatus.PENDING_CONFIRMATION,
        growthPlan: '由 HR 和部门主管共同制定成长计划',
        capabilityTags: ['待补充'],
      },
    });

    return this.createAuthPayload({ ...user, department: null, employee } as any);
  }

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { department: true, employee: true },
    });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return this.toTokenUser(user);
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const current = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employee: true, department: true },
    });
    if (!current) {
      throw new NotFoundException('用户不存在');
    }
    const next = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: dto.name ?? current.name,
        email: dto.email === undefined ? current.email : dto.email || null,
        phone: dto.phone === undefined ? current.phone : dto.phone || null,
        avatarUrl: dto.avatarUrl === undefined ? current.avatarUrl : dto.avatarUrl || null,
      },
      include: { department: true, employee: true },
    });
    if (next.employee) {
      await this.prisma.employee.update({
        where: { id: next.employee.id },
        data: {
          name: next.name,
        },
      });
    }
    return this.toTokenUser(next);
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    if (!verifyPassword(dto.oldPassword, user.passwordHash)) {
      throw new BusinessException('旧密码不正确');
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hashPassword(dto.newPassword) },
    });
    return true;
  }

  private createAuthPayload(user: {
    id: number;
    username: string;
    name: string;
    role: any;
    departmentId: number | null;
    department?: { name: string } | null;
    employee?: { id: number; employeeNo: string } | null;
    avatarUrl?: string | null;
    email?: string | null;
    phone?: string | null;
  }) {
    const tokenUser = this.toTokenUser(user as any);
    const token = this.jwtService.sign(
      {
        sub: String(user.id),
        role: user.role,
      },
      {
        secret: this.configService.get<string>('JWT_SECRET') ?? 'dev-secret',
        expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN') ?? '8h') as any,
      },
    );
    return {
      accessToken: token,
      user: tokenUser,
    };
  }

  private toTokenUser(user: any): TokenUser {
    return {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role as UserRole,
      departmentId: user.departmentId ?? null,
      departmentName: user.department?.name ?? null,
      employeeId: user.employee?.id ?? null,
      employeeNo: user.employee?.employeeNo ?? null,
      avatarUrl: user.avatarUrl ?? null,
      email: user.email ?? null,
      phone: user.phone ?? null,
    };
  }
}

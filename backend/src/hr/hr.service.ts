import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CandidateStatus,
  FeedbackType,
  GrowthPlanStatus,
  ReviewStatus,
  TaskStatus,
  TrainingStatus,
  UserRole,
} from '../common/app-enums';
import {
  CandidateDto,
  DepartmentDto,
  EmployeeDto,
  FeedbackDto,
  GoalDto,
  ReviewDto,
  TrainingDto,
} from './dto/common.dto';
import { createSignature } from '../common/password';

type CurrentUser = {
  id: number;
  role: UserRole;
  departmentId: number | null;
  employeeId: number | null;
};

@Injectable()
export class HrService {
  constructor(private readonly prisma: PrismaService) {}

  async departments() {
    return this.prisma.department.findMany({
      include: {
        manager: { select: { id: true, name: true } },
        _count: { select: { employees: true } },
      },
      orderBy: { id: 'asc' },
    });
  }

  async createDepartment(dto: DepartmentDto) {
    return this.prisma.department.create({
      data: {
        name: dto.name,
        code: dto.code || null,
        parentId: dto.parentId || null,
        description: dto.description || null,
        managerUserId: dto.managerUserId || null,
      },
    });
  }

  async updateDepartment(id: number, dto: DepartmentDto) {
    const exists = await this.prisma.department.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('部门不存在');
    return this.prisma.department.update({
      where: { id },
      data: {
        name: dto.name,
        code: dto.code || null,
        parentId: dto.parentId || null,
        description: dto.description || null,
        managerUserId: dto.managerUserId || null,
      },
    });
  }

  async deleteDepartment(id: number) {
    const relationCount = await this.prisma.department.count({
      where: {
        OR: [{ parentId: id }, { employees: { some: {} } }],
      },
    });
    if (relationCount > 0) {
      throw new BadRequestException('该部门下存在员工或子部门，无法删除');
    }
    await this.prisma.department.delete({ where: { id } });
    return true;
  }

  async employees(user: CurrentUser, keyword?: string) {
    const where =
      user.role === UserRole.EMPLOYEE
        ? { id: user.employeeId ?? -1 }
        : user.role === UserRole.DEPARTMENT_HEAD
          ? { departmentId: user.departmentId ?? -1 }
          : {};
    return this.prisma.employee.findMany({
      where: {
        ...where,
        ...(keyword
          ? {
              OR: [
                { name: { contains: keyword } },
                { employeeNo: { contains: keyword } },
                { position: { contains: keyword } },
              ],
            }
          : {}),
      },
      include: {
        department: true,
        user: { select: { id: true, username: true, role: true, status: true } },
        promotionCandidate: true,
        reviews: { take: 1, orderBy: { createdAt: 'desc' } },
        trainings: { take: 3, orderBy: { createdAt: 'desc' } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async createEmployee(dto: EmployeeDto) {
    const employee = await this.prisma.employee.create({
      data: {
        userId: dto.userId || null,
        employeeNo: dto.employeeNo,
        name: dto.name,
        departmentId: dto.departmentId,
        position: dto.position,
        status: dto.status || 'ACTIVE',
        hireDate: dto.hireDate ? new Date(dto.hireDate) : null,
        growthPlanStatus: dto.growthPlanStatus ?? GrowthPlanStatus.PENDING_CONFIRMATION,
        growthPlan: dto.growthPlan || '由 HR 和部门主管共同制定成长计划',
        capabilityTags: dto.capabilityTagsText
          ? dto.capabilityTagsText
              .split(/[，,]/)
              .map((item) => item.trim())
              .filter(Boolean)
          : ['待确认'],
      },
    });
    await this.createAudit('Employee', employee.id, 'CREATE', '员工建档完成');
    return employee;
  }

  async updateEmployee(id: number, dto: EmployeeDto) {
    const current = await this.prisma.employee.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('员工不存在');
    const updated = await this.prisma.employee.update({
      where: { id },
      data: {
        employeeNo: dto.employeeNo,
        name: dto.name,
        departmentId: dto.departmentId,
        position: dto.position,
        status: dto.status || current.status,
        hireDate: dto.hireDate ? new Date(dto.hireDate) : current.hireDate,
        growthPlanStatus: dto.growthPlanStatus ?? current.growthPlanStatus,
        growthPlan: dto.growthPlan ?? current.growthPlan,
        capabilityTags: dto.capabilityTagsText
          ? dto.capabilityTagsText
              .split(/[，,]/)
              .map((item) => item.trim())
              .filter(Boolean)
          : (current.capabilityTags ?? []),
      },
    });
    await this.createAudit('Employee', id, 'UPDATE', '员工档案更新');
    return updated;
  }

  async deleteEmployee(id: number) {
    const hasRelations = await Promise.all([
      this.prisma.performanceReview.count({ where: { employeeId: id } }),
      this.prisma.trainingRecord.count({ where: { employeeId: id } }),
      this.prisma.promotionCandidate.count({ where: { employeeId: id } }),
      this.prisma.feedbackLog.count({ where: { employeeId: id } }),
      this.prisma.goalTask.count({ where: { employeeId: id } }),
    ]);
    if (hasRelations.some((count) => count > 0)) {
      throw new BadRequestException('该员工存在绩效、培训或晋升相关记录，无法删除');
    }
    await this.prisma.employee.delete({ where: { id } });
    await this.createAudit('Employee', id, 'DELETE', '员工档案删除');
    return true;
  }

  async confirmGrowthPlan(employeeId: number, user: CurrentUser) {
    const employee = await this.prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) throw new NotFoundException('员工不存在');
    if (![UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN, UserRole.DEPARTMENT_HEAD].includes(user.role)) {
      throw new ForbiddenException('没有权限确认成长计划');
    }
    return this.prisma.employee.update({
      where: { id: employeeId },
      data: {
        growthPlanStatus: GrowthPlanStatus.CONFIRMED,
        planConfirmedById: user.id,
        planConfirmedAt: new Date(),
      },
    });
  }

  async receiveGrowthPlan(employeeId: number) {
    return this.prisma.employee.update({
      where: { id: employeeId },
      data: {
        growthPlanStatus: GrowthPlanStatus.RECEIVED,
        planReceivedAt: new Date(),
      },
    });
  }

  async archiveGrowthPlan(employeeId: number) {
    return this.prisma.employee.update({
      where: { id: employeeId },
      data: { growthPlanStatus: GrowthPlanStatus.ARCHIVED },
    });
  }

  async reviews(user: CurrentUser) {
    return this.prisma.performanceReview.findMany({
      where:
        user.role === UserRole.EMPLOYEE
          ? { employeeId: user.employeeId ?? -1 }
          : user.role === UserRole.DEPARTMENT_HEAD
            ? { employee: { departmentId: user.departmentId ?? -1 } }
            : {},
      include: {
        employee: { include: { department: true } },
        reviewer: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createReview(dto: ReviewDto, user: CurrentUser) {
    return this.prisma.performanceReview.create({
      data: {
        employeeId: dto.employeeId,
        reviewerId: user.id,
        reviewMonth: dto.reviewMonth,
        score: dto.score,
        dimensionScores: dto.dimensionScores || {
          目标完成: 80,
          协同沟通: 86,
          专业成长: 84,
        },
        status: dto.status ?? ReviewStatus.COMPLETED,
        suggestion: dto.suggestion || '继续围绕关键项目和能力提升计划推进',
        reviewDate: new Date(),
      },
    });
  }

  async updateReview(id: number, dto: ReviewDto) {
    return this.prisma.performanceReview.update({
      where: { id },
      data: {
        employeeId: dto.employeeId,
        reviewMonth: dto.reviewMonth,
        score: dto.score,
        dimensionScores: dto.dimensionScores || undefined,
        status: dto.status ?? ReviewStatus.COMPLETED,
        suggestion: dto.suggestion || null,
      },
    });
  }

  async training(user: CurrentUser) {
    return this.prisma.trainingRecord.findMany({
      where:
        user.role === UserRole.EMPLOYEE
          ? { employeeId: user.employeeId ?? -1 }
          : user.role === UserRole.DEPARTMENT_HEAD
            ? { employee: { departmentId: user.departmentId ?? -1 } }
            : {},
      include: {
        employee: { include: { department: true } },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createTraining(dto: TrainingDto, user: CurrentUser) {
    const record = await this.prisma.trainingRecord.create({
      data: {
        employeeId: dto.employeeId,
        title: dto.title,
        provider: dto.provider,
        status: dto.status ?? TrainingStatus.COMPLETED,
        score: dto.score ?? 92,
        hours: dto.hours ?? 8,
        completedAt: dto.completedAt ? new Date(dto.completedAt) : new Date(),
        resultSummary: dto.resultSummary || '学习成果良好，已转化为日常工作实践',
        certificateNo: dto.certificateNo || `TR-${Date.now()}`,
        createdById: user.id,
      },
    });
    const employee = await this.prisma.employee.findUnique({ where: { id: dto.employeeId } });
    if (employee) {
      const tags = Array.isArray(employee.capabilityTags) ? (employee.capabilityTags as string[]) : [];
      await this.prisma.employee.update({
        where: { id: employee.id },
        data: {
          trainingHours: { increment: dto.hours ?? 8 },
          capabilityTags: Array.from(new Set([...tags, dto.title, dto.provider].slice(0, 6))),
          performanceSummary: dto.resultSummary || employee.performanceSummary,
        },
      });
    }
    return record;
  }

  async candidates(user: CurrentUser) {
    return this.prisma.promotionCandidate.findMany({
      where:
        user.role === UserRole.DEPARTMENT_HEAD
          ? { departmentId: user.departmentId ?? -1 }
          : {},
      include: {
        employee: { include: { department: true } },
        department: true,
        reviewedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createCandidate(dto: CandidateDto, user: CurrentUser) {
    return this.prisma.promotionCandidate.create({
      data: {
        employeeId: dto.employeeId,
        departmentId: dto.departmentId,
        status: dto.status ?? CandidateStatus.OBSERVING,
        observedSince: new Date(dto.observedSince),
        reviewedById: user.id,
        observationReason: dto.observationReason,
        capabilityTags: dto.capabilityTagsText
          ? dto.capabilityTagsText.split(/[，,]/).map((item) => item.trim()).filter(Boolean)
          : ['待观察'],
        suggestion: dto.suggestion || '建议持续跟踪关键项目交付和团队影响力',
      },
    });
  }

  async archiveCandidate(id: number) {
    return this.prisma.promotionCandidate.update({
      where: { id },
      data: { status: CandidateStatus.ARCHIVED, archivedAt: new Date() },
    });
  }

  async feedback(user: CurrentUser) {
    return this.prisma.feedbackLog.findMany({
      where:
        user.role === UserRole.EMPLOYEE
          ? { employeeId: user.employeeId ?? -1 }
          : user.role === UserRole.DEPARTMENT_HEAD
            ? { employee: { departmentId: user.departmentId ?? -1 } }
            : {},
      include: {
        employee: { include: { department: true } },
        source: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createFeedback(dto: FeedbackDto, user: CurrentUser) {
    return this.prisma.feedbackLog.create({
      data: {
        employeeId: dto.employeeId,
        sourceUserId: dto.sourceUserId ?? user.id,
        type: dto.type,
        content: dto.content,
        followUpAction: dto.followUpAction || null,
      },
    });
  }

  async goals(user: CurrentUser) {
    return this.prisma.goalTask.findMany({
      where:
        user.role === UserRole.EMPLOYEE
          ? { employeeId: user.employeeId ?? -1 }
          : user.role === UserRole.DEPARTMENT_HEAD
            ? { employee: { departmentId: user.departmentId ?? -1 } }
            : {},
      include: {
        employee: { include: { department: true } },
        assignedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createGoal(dto: GoalDto, user: CurrentUser) {
    return this.prisma.goalTask.create({
      data: {
        employeeId: dto.employeeId,
        assignedById: dto.assignedById ?? user.id,
        title: dto.title,
        category: dto.category,
        priority: dto.priority,
        progress: dto.progress,
        status: dto.status ?? TaskStatus.NOT_STARTED,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        description: dto.description || null,
      },
    });
  }

  async auditLogs() {
    return this.prisma.auditLog.findMany({
      include: { actor: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  private async createAudit(
    entityType: string,
    entityId: number,
    action: string,
    message: string,
    actorUserId?: number | null,
  ) {
    await this.prisma.auditLog.create({
      data: {
        actorUserId: actorUserId ?? null,
        entityType,
        entityId,
        action,
        message,
        signature: createSignature(`${entityType}:${entityId}:${action}:${message}`),
      },
    });
  }
}

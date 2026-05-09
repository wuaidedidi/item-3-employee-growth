import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '../common/app-enums';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async overview(user: {
    id: number;
    role: UserRole;
    departmentId: number | null;
    employeeId: number | null;
  }) {
    const employeeWhere =
      user.role === UserRole.DEPARTMENT_HEAD
        ? { departmentId: user.departmentId ?? -1 }
        : user.role === UserRole.EMPLOYEE
          ? { id: user.employeeId ?? -1 }
          : {};
    const relationWhere =
      user.role === UserRole.DEPARTMENT_HEAD
        ? { employee: { departmentId: user.departmentId ?? -1 } }
        : user.role === UserRole.EMPLOYEE
          ? { employeeId: user.employeeId ?? -1 }
          : {};

    const [totalEmployees, pendingReviews, trainingRecords, observing, departments, employees, reviews, logs] =
      await Promise.all([
        this.prisma.employee.count({ where: employeeWhere }),
        this.prisma.performanceReview.count({ where: { status: 'PENDING' as any } }),
        this.prisma.trainingRecord.findMany({
          where: relationWhere,
          include: { employee: true },
        }),
        this.prisma.promotionCandidate.count({ where: { status: 'OBSERVING' as any } }),
        this.prisma.department.findMany({ orderBy: { id: 'asc' } }),
        this.prisma.employee.findMany({
          where: employeeWhere,
          include: { department: true, user: true },
          orderBy: { updatedAt: 'desc' },
          take: 8,
        }),
        this.prisma.performanceReview.findMany({
          where: relationWhere,
          include: { employee: true },
        }),
        this.prisma.auditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 6,
          include: { actor: true },
        }),
      ]);

    const totalTraining = trainingRecords.length;
    const completedTraining = trainingRecords.filter((item) => item.status === 'COMPLETED').length;
    const trainingCompletionRate = totalTraining === 0 ? 0 : Math.round((completedTraining / totalTraining) * 100);

    const reviewStats = reviews.filter((item) => item.status === 'COMPLETED');
    const overallReviewAverage =
      reviewStats.length === 0
        ? 0
        : Number(
            (
              reviewStats.reduce((sum, item) => sum + Number(item.score), 0) / reviewStats.length
            ).toFixed(1),
          );

    const departmentPerformance = departments.map((department) => {
      const departmentReviews = reviews.filter((item) => item.employee.departmentId === department.id);
      const score =
        departmentReviews.length === 0
          ? 0
          : Number(
              (
                departmentReviews.reduce((sum, item) => sum + Number(item.score), 0) /
                departmentReviews.length
              ).toFixed(1),
            );
      return {
        departmentId: department.id,
        departmentName: department.name,
        score,
      };
    });

    return {
      summary: {
        totalEmployees,
        pendingReviews,
        trainingCompletionRate,
        observing,
        overallReviewAverage,
      },
      departmentPerformance,
      focusEmployees: employees.map((employee) => ({
        id: employee.id,
        name: employee.name,
        employeeNo: employee.employeeNo,
        departmentName: employee.department?.name ?? '',
        position: employee.position,
        growthPlanStatus: employee.growthPlanStatus,
        performanceSummary: employee.performanceSummary,
      })),
      recentActivities: logs.map((log) => ({
        id: log.id,
        entityType: log.entityType,
        action: log.action,
        message: log.message,
        createdAt: log.createdAt,
        actorName: log.actor?.name ?? '系统',
      })),
    };
  }
}

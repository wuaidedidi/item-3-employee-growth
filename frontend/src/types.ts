export type UserRole = 'SYSTEM_ADMIN' | 'HR_ADMIN' | 'DEPARTMENT_HEAD' | 'EMPLOYEE';

export type CurrentUser = {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  departmentId: number | null;
  departmentName: string | null;
  employeeId: number | null;
  employeeNo: string | null;
  avatarUrl?: string | null;
  email?: string | null;
  phone?: string | null;
};

export type ApiResponse<T> = {
  code: number;
  message: string;
  data: T;
};

export type Department = {
  id: number;
  name: string;
  code?: string | null;
  description?: string | null;
  manager?: { id: number; name: string } | null;
  _count?: { employees: number };
};

export type Employee = {
  id: number;
  userId?: number | null;
  employeeNo: string;
  name: string;
  departmentId: number;
  position: string;
  status: string;
  hireDate?: string | null;
  growthPlanStatus: string;
  growthPlan: string;
  capabilityTags?: string[];
  trainingHours: number;
  performanceSummary?: string | null;
  department?: Department;
};

export type DashboardData = {
  summary: {
    totalEmployees: number;
    pendingReviews: number;
    trainingCompletionRate: number;
    observing: number;
    overallReviewAverage: number;
  };
  departmentPerformance: Array<{
    departmentId: number;
    departmentName: string;
    score: number;
  }>;
  focusEmployees: Array<{
    id: number;
    name: string;
    employeeNo: string;
    departmentName: string;
    position: string;
    growthPlanStatus: string;
    performanceSummary?: string | null;
  }>;
  recentActivities: Array<{
    id: number;
    entityType: string;
    action: string;
    message: string;
    createdAt: string;
    actorName: string;
  }>;
};


export enum UserRole {
  SYSTEM_ADMIN = 'SYSTEM_ADMIN',
  HR_ADMIN = 'HR_ADMIN',
  DEPARTMENT_HEAD = 'DEPARTMENT_HEAD',
  EMPLOYEE = 'EMPLOYEE',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED',
}

export enum GrowthPlanStatus {
  PENDING_CONFIRMATION = 'PENDING_CONFIRMATION',
  CONFIRMED = 'CONFIRMED',
  RECEIVED = 'RECEIVED',
  ARCHIVED = 'ARCHIVED',
}

export enum ReviewStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
}

export enum TrainingStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export enum CandidateStatus {
  OBSERVING = 'OBSERVING',
  APPROVED = 'APPROVED',
  ARCHIVED = 'ARCHIVED',
}

export enum TaskStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export enum FeedbackType {
  POSITIVE = 'POSITIVE',
  IMPROVEMENT = 'IMPROVEMENT',
}


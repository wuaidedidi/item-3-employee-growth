import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import {
  CandidateStatus,
  FeedbackType,
  GrowthPlanStatus,
  ReviewStatus,
  TaskStatus,
  TrainingStatus,
} from '../../common/app-enums';

export class IdParamDto {
  @Type(() => Number)
  @IsInt({ message: 'ID 必须是整数' })
  id!: number;
}

export class ListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '页码必须是整数' })
  @Min(1, { message: '页码不能小于 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '每页数量必须是整数' })
  @Min(1, { message: '每页数量不能小于 1' })
  @Max(100, { message: '每页数量不能超过 100' })
  pageSize?: number = 10;

  @IsOptional()
  @IsString({ message: '关键词必须是字符串' })
  keyword?: string;
}

export class DepartmentDto {
  @IsString({ message: '部门名称必须是字符串' })
  name!: string;

  @IsOptional()
  @IsString({ message: '部门编码必须是字符串' })
  code?: string | null;

  @IsOptional()
  @IsInt({ message: '上级部门 ID 必须是整数' })
  parentId?: number | null;

  @IsOptional()
  @IsString({ message: '部门描述必须是字符串' })
  description?: string | null;

  @IsOptional()
  @IsInt({ message: '负责人 ID 必须是整数' })
  managerUserId?: number | null;
}

export class EmployeeDto {
  @IsOptional()
  @IsInt({ message: '关联用户 ID 必须是整数' })
  userId?: number | null;

  @IsString({ message: '工号必须是字符串' })
  employeeNo!: string;

  @IsString({ message: '姓名必须是字符串' })
  name!: string;

  @IsInt({ message: '部门必须是整数' })
  departmentId!: number;

  @IsString({ message: '职位必须是字符串' })
  position!: string;

  @IsOptional()
  @IsString({ message: '状态必须是字符串' })
  status?: string;

  @IsOptional()
  @IsDateString({}, { message: '入职日期格式不正确' })
  hireDate?: string | null;

  @IsOptional()
  @IsEnum(GrowthPlanStatus, { message: '成长计划状态不正确' })
  growthPlanStatus?: GrowthPlanStatus;

  @IsOptional()
  @IsString({ message: '成长计划必须是字符串' })
  growthPlan?: string | null;

  @IsOptional()
  @IsString({ message: '能力标签必须是字符串' })
  capabilityTagsText?: string;
}

export class ReviewDto {
  @IsInt({ message: '员工 ID 必须是整数' })
  employeeId!: number;

  @IsString({ message: '评估月份必须是字符串' })
  reviewMonth!: string;

  @Type(() => Number)
  @IsInt({ message: '评分必须是整数' })
  score!: number;

  @IsOptional()
  dimensionScores?: Record<string, number>;

  @IsOptional()
  @IsEnum(ReviewStatus, { message: '评估状态不正确' })
  status?: ReviewStatus;

  @IsOptional()
  @IsString({ message: '建议必须是字符串' })
  suggestion?: string | null;
}

export class TrainingDto {
  @IsInt({ message: '员工 ID 必须是整数' })
  employeeId!: number;

  @IsString({ message: '课程名称必须是字符串' })
  title!: string;

  @IsString({ message: '培训机构必须是字符串' })
  provider!: string;

  @IsOptional()
  @IsEnum(TrainingStatus, { message: '培训状态不正确' })
  status?: TrainingStatus;

  @IsOptional()
  @Type(() => Number)
  score?: number | null;

  @IsOptional()
  @Type(() => Number)
  hours?: number;

  @IsOptional()
  @IsDateString({}, { message: '完成日期格式不正确' })
  completedAt?: string | null;

  @IsOptional()
  @IsString({ message: '学习成果必须是字符串' })
  resultSummary?: string | null;

  @IsOptional()
  @IsString({ message: '证书编号必须是字符串' })
  certificateNo?: string | null;
}

export class CandidateDto {
  @IsInt({ message: '员工 ID 必须是整数' })
  employeeId!: number;

  @IsInt({ message: '部门 ID 必须是整数' })
  departmentId!: number;

  @IsOptional()
  @IsEnum(CandidateStatus, { message: '观察状态不正确' })
  status?: CandidateStatus;

  @IsDateString({}, { message: '观察起始日期格式不正确' })
  observedSince!: string;

  @IsString({ message: '观察原因必须是字符串' })
  observationReason!: string;

  @IsOptional()
  capabilityTagsText?: string;

  @IsOptional()
  @IsString({ message: '晋升建议必须是字符串' })
  suggestion?: string | null;
}

export class FeedbackDto {
  @IsInt({ message: '员工 ID 必须是整数' })
  employeeId!: number;

  @IsOptional()
  @IsInt({ message: '来源用户 ID 必须是整数' })
  sourceUserId?: number | null;

  @IsEnum(FeedbackType, { message: '反馈类型不正确' })
  type!: FeedbackType;

  @IsString({ message: '反馈内容必须是字符串' })
  content!: string;

  @IsOptional()
  @IsString({ message: '跟进措施必须是字符串' })
  followUpAction?: string | null;
}

export class GoalDto {
  @IsInt({ message: '员工 ID 必须是整数' })
  employeeId!: number;

  @IsOptional()
  @IsInt({ message: '分配人 ID 必须是整数' })
  assignedById?: number | null;

  @IsString({ message: '任务标题必须是字符串' })
  title!: string;

  @IsString({ message: '分类必须是字符串' })
  category!: string;

  @IsString({ message: '优先级必须是字符串' })
  priority!: string;

  @Type(() => Number)
  @Min(0, { message: '进度不能小于 0' })
  @Max(100, { message: '进度不能超过 100' })
  progress!: number;

  @IsOptional()
  @IsEnum(TaskStatus, { message: '任务状态不正确' })
  status?: TaskStatus;

  @IsOptional()
  @IsDateString({}, { message: '截止日期格式不正确' })
  dueDate?: string | null;

  @IsOptional()
  @IsString({ message: '任务描述必须是字符串' })
  description?: string | null;
}


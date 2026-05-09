import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { Roles } from '../common/roles.decorator';
import { UserRole } from '../common/app-enums';
import { HrService } from './hr.service';
import {
  CandidateDto,
  DepartmentDto,
  EmployeeDto,
  FeedbackDto,
  GoalDto,
  IdParamDto,
  ListQueryDto,
  ReviewDto,
  TrainingDto,
} from './dto/common.dto';

@ApiTags('HR 业务')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HrController {
  constructor(private readonly hrService: HrService) {}

  @Get('departments')
  departments() {
    return this.hrService.departments();
  }

  @Post('departments')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN)
  createDepartment(@Body() dto: DepartmentDto) {
    return this.hrService.createDepartment(dto);
  }

  @Patch('departments/:id')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN)
  updateDepartment(@Param() params: IdParamDto, @Body() dto: DepartmentDto) {
    return this.hrService.updateDepartment(params.id, dto);
  }

  @Delete('departments/:id')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN)
  deleteDepartment(@Param() params: IdParamDto) {
    return this.hrService.deleteDepartment(params.id);
  }

  @Get('employees')
  employees(@CurrentUser() user: any, @Query() query: ListQueryDto) {
    return this.hrService.employees(user, query.keyword);
  }

  @Post('employees')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN)
  createEmployee(@Body() dto: EmployeeDto) {
    return this.hrService.createEmployee(dto);
  }

  @Patch('employees/:id')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN)
  updateEmployee(@Param() params: IdParamDto, @Body() dto: EmployeeDto) {
    return this.hrService.updateEmployee(params.id, dto);
  }

  @Delete('employees/:id')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN)
  deleteEmployee(@Param() params: IdParamDto) {
    return this.hrService.deleteEmployee(params.id);
  }

  @Post('employees/:id/confirm-plan')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN, UserRole.DEPARTMENT_HEAD)
  confirmGrowthPlan(@Param() params: IdParamDto, @CurrentUser() user: any) {
    return this.hrService.confirmGrowthPlan(params.id, user);
  }

  @Post('employees/:id/receive-plan')
  receiveGrowthPlan(@Param() params: IdParamDto) {
    return this.hrService.receiveGrowthPlan(params.id);
  }

  @Post('employees/:id/archive-plan')
  archiveGrowthPlan(@Param() params: IdParamDto) {
    return this.hrService.archiveGrowthPlan(params.id);
  }

  @Get('performance-reviews')
  reviews(@CurrentUser() user: any) {
    return this.hrService.reviews(user);
  }

  @Post('performance-reviews')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN, UserRole.DEPARTMENT_HEAD)
  createReview(@Body() dto: ReviewDto, @CurrentUser() user: any) {
    return this.hrService.createReview(dto, user);
  }

  @Patch('performance-reviews/:id')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN, UserRole.DEPARTMENT_HEAD)
  updateReview(@Param() params: IdParamDto, @Body() dto: ReviewDto) {
    return this.hrService.updateReview(params.id, dto);
  }

  @Get('training-records')
  training(@CurrentUser() user: any) {
    return this.hrService.training(user);
  }

  @Post('training-records')
  createTraining(@Body() dto: TrainingDto, @CurrentUser() user: any) {
    return this.hrService.createTraining(dto, user);
  }

  @Get('promotion-candidates')
  candidates(@CurrentUser() user: any) {
    return this.hrService.candidates(user);
  }

  @Post('promotion-candidates')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN, UserRole.DEPARTMENT_HEAD)
  createCandidate(@Body() dto: CandidateDto, @CurrentUser() user: any) {
    return this.hrService.createCandidate(dto, user);
  }

  @Patch('promotion-candidates/:id/archive')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN, UserRole.DEPARTMENT_HEAD)
  archiveCandidate(@Param() params: IdParamDto) {
    return this.hrService.archiveCandidate(params.id);
  }

  @Get('feedback-logs')
  feedback(@CurrentUser() user: any) {
    return this.hrService.feedback(user);
  }

  @Post('feedback-logs')
  createFeedback(@Body() dto: FeedbackDto, @CurrentUser() user: any) {
    return this.hrService.createFeedback(dto, user);
  }

  @Get('goal-tasks')
  goals(@CurrentUser() user: any) {
    return this.hrService.goals(user);
  }

  @Post('goal-tasks')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN, UserRole.DEPARTMENT_HEAD)
  createGoal(@Body() dto: GoalDto, @CurrentUser() user: any) {
    return this.hrService.createGoal(dto, user);
  }

  @Get('audit-logs')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HR_ADMIN)
  auditLogs() {
    return this.hrService.auditLogs();
  }
}

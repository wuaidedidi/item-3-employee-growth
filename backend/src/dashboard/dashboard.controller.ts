import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { DashboardService } from './dashboard.service';

@ApiTags('看板')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('overview')
  overview(
    @CurrentUser()
    user: { id: number; role: any; departmentId: number | null; employeeId: number | null },
  ) {
    return this.dashboardService.overview(user);
  }
}


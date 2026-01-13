import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ReportingService } from './reporting.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/entities/user.entity';

@Controller('reports')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Get('daily')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  async getDailyStats(
    @Query('date') date?: string,
  ) {
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    return this.reportingService.getDailyStats(targetDate, nextDay);
  }

  @Get('weekly')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  async getWeeklyStats() {
    return this.reportingService.getWeeklyStats();
  }

  @Get('monthly-finance')
  @Roles(UserRole.ADMIN, UserRole.FINANCE)
  async getMonthlyFinanceReport() {
    return this.reportingService.getMonthlyFinanceReport();
  }
}

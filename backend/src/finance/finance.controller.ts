import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FinanceService } from './finance.service';
import { CreatePayoutDto } from './dto/create-payout.dto';
import { ApprovePayoutDto } from './dto/approve-payout.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/entities/user.entity';
import { PayoutStatus } from './entities/payout.entity';

@Controller('finance')
@UseGuards(AuthGuard('jwt'))
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Post('payouts')
  @UseGuards(RolesGuard)
  @Roles(UserRole.FINANCE, UserRole.ADMIN)
  create(@Body() createPayoutDto: CreatePayoutDto) {
    return this.financeService.create(createPayoutDto);
  }

  @Get('payouts')
  @UseGuards(RolesGuard)
  @Roles(UserRole.FINANCE, UserRole.ADMIN, UserRole.SUPERVISOR)
  findAll(@Query('status') status?: PayoutStatus) {
    return this.financeService.findAll(status);
  }

  @Patch('payouts/:id/approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.FINANCE, UserRole.ADMIN)
  approve(@Param('id') id: string, @Body() approvePayoutDto: ApprovePayoutDto) {
    return this.financeService.approve(id, approvePayoutDto);
  }

  @Patch('payouts/:id/paid')
  @UseGuards(RolesGuard)
  @Roles(UserRole.FINANCE, UserRole.ADMIN)
  markAsPaid(@Param('id') id: string, @Body('transactionRef') transactionRef: string) {
    return this.financeService.markAsPaid(id, transactionRef);
  }

  @Get('engineer/:engineerId/payouts')
  getEngineerPayouts(@Param('engineerId') engineerId: string) {
    return this.financeService.getEngineerPayouts(engineerId);
  }

  @Post('auto-calculate')
  @UseGuards(RolesGuard)
  @Roles(UserRole.FINANCE, UserRole.ADMIN)
  autoCalculatePayouts() {
    return this.financeService.autoCalculatePayouts();
  }

  @Patch('payouts/:id/reject')
  @UseGuards(RolesGuard)
  @Roles(UserRole.FINANCE, UserRole.ADMIN)
  rejectPayout(@Param('id') id: string, @Body('reason') reason: string) {
    return this.financeService.rejectPayout(id, reason);
  }

  @Get('summary')
  @UseGuards(RolesGuard)
  @Roles(UserRole.FINANCE, UserRole.ADMIN, UserRole.SUPERVISOR)
  getFinancialSummary(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.financeService.getFinancialSummary(start, end);
  }
}

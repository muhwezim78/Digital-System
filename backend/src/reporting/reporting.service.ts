import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { MailerService } from '@nestjs-modules/mailer';
import { Task, TaskStatus } from '../tasks/entities/task.entity';
import { User } from '../common/entities/user.entity';
import { Payout, PayoutStatus } from '../finance/entities/payout.entity';

@Injectable()
export class ReportingService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Payout)
    private payoutRepository: Repository<Payout>,
    private mailerService: MailerService,
  ) {}

  // Daily report at 6 PM
  @Cron('0 18 * * *')
  async sendDailyReport() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const stats = await this.getDailyStats(today, tomorrow);
    
    // Send to admins and supervisors
    const recipients = await this.userRepository
      .createQueryBuilder('user')
      .where('user.role IN (:...roles)', { roles: ['ADMIN', 'SUPERVISOR'] })
      .andWhere('user.isActive = :active', { active: true })
      .getMany();

    for (const recipient of recipients) {
      await this.mailerService.sendMail({
        to: recipient.email,
        subject: `Daily Operations Report - ${today.toDateString()}`,
        html: this.generateDailyReportHtml(stats, today),
      });
    }
  }

  async getDailyStats(startDate: Date, endDate: Date) {
    const tasks = await this.taskRepository.find({
      where: {
        createdAt: Between(startDate, endDate),
      },
    });

    const completed = tasks.filter(t => t.status === TaskStatus.CLOSED).length;
    const pending = tasks.filter(t => 
      [TaskStatus.NEW, TaskStatus.ASSIGNED, TaskStatus.IN_PROGRESS].includes(t.status)
    ).length;

    return {
      total: tasks.length,
      completed,
      pending,
      completionRate: tasks.length > 0 ? (completed / tasks.length * 100).toFixed(1) : 0,
    };
  }

  async getWeeklyStats() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const tasks = await this.taskRepository.find({
      where: {
        createdAt: Between(weekAgo, new Date()),
      },
      relations: ['assignedTo'],
    });

    // Engineer performance
    const engineerStats = tasks.reduce((acc, task) => {
      if (task.assignedTo) {
        const id = task.assignedTo.id;
        if (!acc[id]) {
          acc[id] = { name: task.assignedTo.fullName, completed: 0, total: 0 };
        }
        acc[id].total++;
        if (task.status === TaskStatus.CLOSED) {
          acc[id].completed++;
        }
      }
      return acc;
    }, {});

    return {
      totalTasks: tasks.length,
      engineerStats: Object.values(engineerStats),
    };
  }

  async getMonthlyFinanceReport() {
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);

    const payouts = await this.payoutRepository.find({
      where: {
        createdAt: Between(monthAgo, new Date()),
      },
      relations: ['engineer'],
    });

    const totalPaid = payouts
      .filter(p => p.status === PayoutStatus.PAID)
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const pending = payouts
      .filter(p => p.status === PayoutStatus.PENDING)
      .reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      totalPayouts: payouts.length,
      totalPaid,
      pending,
      byEngineer: this.groupPayoutsByEngineer(payouts),
    };
  }

  private groupPayoutsByEngineer(payouts: Payout[]) {
    return payouts.reduce((acc, payout) => {
      const id = payout.engineer.id;
      if (!acc[id]) {
        acc[id] = {
          name: payout.engineer.fullName,
          total: 0,
          paid: 0,
        };
      }
      acc[id].total += Number(payout.amount);
      if (payout.status === PayoutStatus.PAID) {
        acc[id].paid += Number(payout.amount);
      }
      return acc;
    }, {});
  }

  private generateDailyReportHtml(stats: any, date: Date): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; }
          .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin: 20px 0; }
          .stat-card { background: #f7fafc; padding: 15px; border-radius: 8px; border-left: 4px solid #667eea; }
          .stat-value { font-size: 32px; font-weight: bold; color: #667eea; }
          .stat-label { color: #718096; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Daily Operations Report</h1>
            <p>${date.toDateString()}</p>
          </div>
          <div class="stats">
            <div class="stat-card">
              <div class="stat-value">${stats.total}</div>
              <div class="stat-label">Total Tasks</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${stats.completed}</div>
              <div class="stat-label">Completed</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${stats.pending}</div>
              <div class="stat-label">Pending</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${stats.completionRate}%</div>
              <div class="stat-label">Completion Rate</div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

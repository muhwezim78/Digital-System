import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payout, PayoutStatus } from './entities/payout.entity';
import { Task, TaskStatus } from '../tasks/entities/task.entity';
import { CreatePayoutDto } from './dto/create-payout.dto';
import { ApprovePayoutDto } from './dto/approve-payout.dto';

@Injectable()
export class FinanceService {
  constructor(
    @InjectRepository(Payout)
    private payoutRepository: Repository<Payout>,
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  async create(createPayoutDto: CreatePayoutDto) {
    const { taskId, engineerId, amount } = createPayoutDto;

    // Verify task is approved
    const task = await this.taskRepository.findOne({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.status !== TaskStatus.APPROVED) {
      throw new NotFoundException('Task must be approved before creating payout');
    }

    const payout = this.payoutRepository.create({
      taskId,
      engineerId,
      amount,
    });

    return this.payoutRepository.save(payout);
  }

  async findAll(status?: PayoutStatus) {
    const query = this.payoutRepository
      .createQueryBuilder('payout')
      .leftJoinAndSelect('payout.engineer', 'engineer')
      .leftJoinAndSelect('payout.task', 'task');

    if (status) {
      query.where('payout.status = :status', { status });
    }

    return query.orderBy('payout.createdAt', 'DESC').getMany();
  }

  async approve(id: string, approvePayoutDto: ApprovePayoutDto) {
    const payout = await this.payoutRepository.findOne({
      where: { id },
      relations: ['task'],
    });

    if (!payout) {
      throw new NotFoundException('Payout not found');
    }

    payout.status = PayoutStatus.APPROVED;
    payout.comments = approvePayoutDto.comments;

    await this.payoutRepository.save(payout);

    return payout;
  }

  async markAsPaid(id: string, transactionRef: string) {
    const payout = await this.payoutRepository.findOne({
      where: { id },
      relations: ['task'],
    });

    if (!payout) {
      throw new NotFoundException('Payout not found');
    }

    payout.status = PayoutStatus.PAID;
    payout.transactionRef = transactionRef;
    payout.paidAt = new Date();

    await this.payoutRepository.save(payout);

    // Update task status
    payout.task.status = TaskStatus.PAID;
    await this.taskRepository.save(payout.task);

    return payout;
  }

  async getEngineerPayouts(engineerId: string) {
    return this.payoutRepository.find({
      where: { engineerId },
      relations: ['task'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Automatically calculate and create payouts for all approved tasks without payouts
   */
  async autoCalculatePayouts() {
    // Find all approved tasks that don't have payouts yet
    const approvedTasks = await this.taskRepository
      .createQueryBuilder('task')
      .leftJoin('payout', 'payout', 'payout.taskId = task.id')
      .where('task.status = :status', { status: TaskStatus.APPROVED })
      .andWhere('payout.id IS NULL')
      .andWhere('task.earningPotential IS NOT NULL')
      .getMany();

    const createdPayouts = [];

    for (const task of approvedTasks) {
      const payout = this.payoutRepository.create({
        taskId: task.id,
        engineerId: task.assignedToId,
        amount: task.earningPotential,
        status: PayoutStatus.PENDING,
      });

      const savedPayout = await this.payoutRepository.save(payout);
      createdPayouts.push(savedPayout);
    }

    return {
      message: `Created ${createdPayouts.length} payouts`,
      payouts: createdPayouts,
    };
  }

  /**
   * Reject a payout with reason
   */
  async rejectPayout(id: string, reason: string) {
    const payout = await this.payoutRepository.findOne({
      where: { id },
      relations: ['task'],
    });

    if (!payout) {
      throw new NotFoundException('Payout not found');
    }

    payout.status = PayoutStatus.REJECTED;
    payout.comments = reason;

    await this.payoutRepository.save(payout);

    // Update task status back to SUBMITTED for re-review
    payout.task.status = TaskStatus.SUBMITTED;
    await this.taskRepository.save(payout.task);

    return payout;
  }

  /**
   * Get financial summary for a date range
   */
  async getFinancialSummary(startDate?: Date, endDate?: Date) {
    const query = this.payoutRepository.createQueryBuilder('payout');

    if (startDate && endDate) {
      query.where('payout.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    const payouts = await query.getMany();

    const summary = {
      totalPayouts: payouts.length,
      totalAmount: payouts.reduce((sum, p) => sum + Number(p.amount), 0),
      pending: {
        count: payouts.filter((p) => p.status === PayoutStatus.PENDING).length,
        amount: payouts
          .filter((p) => p.status === PayoutStatus.PENDING)
          .reduce((sum, p) => sum + Number(p.amount), 0),
      },
      approved: {
        count: payouts.filter((p) => p.status === PayoutStatus.APPROVED).length,
        amount: payouts
          .filter((p) => p.status === PayoutStatus.APPROVED)
          .reduce((sum, p) => sum + Number(p.amount), 0),
      },
      paid: {
        count: payouts.filter((p) => p.status === PayoutStatus.PAID).length,
        amount: payouts
          .filter((p) => p.status === PayoutStatus.PAID)
          .reduce((sum, p) => sum + Number(p.amount), 0),
      },
      rejected: {
        count: payouts.filter((p) => p.status === PayoutStatus.REJECTED).length,
        amount: payouts
          .filter((p) => p.status === PayoutStatus.REJECTED)
          .reduce((sum, p) => sum + Number(p.amount), 0),
      },
    };

    return summary;
  }
}

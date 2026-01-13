import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  async create(createTaskDto: CreateTaskDto, createdById: string) {
    // Generate reference ID
    const count = await this.taskRepository.count();
    const referenceId = `TSK-${String(count + 1).padStart(4, '0')}`;

    const task = this.taskRepository.create({
      ...createTaskDto,
      referenceId,
      createdById,
    });

    return this.taskRepository.save(task);
  }

  async findAll(filters?: {
    status?: TaskStatus;
    assignedToId?: string;
    type?: string;
  }) {
    const query = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.assignedTo', 'assignedTo')
      .leftJoinAndSelect('task.createdBy', 'createdBy');

    if (filters?.status) {
      query.andWhere('task.status = :status', { status: filters.status });
    }

    if (filters?.assignedToId) {
      query.andWhere('task.assignedToId = :assignedToId', {
        assignedToId: filters.assignedToId,
      });
    }

    if (filters?.type) {
      query.andWhere('task.type = :type', { type: filters.type });
    }

    return query.orderBy('task.createdAt', 'DESC').getMany();
  }

  async findOne(id: string) {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['assignedTo', 'createdBy', 'forms'],
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return task;
  }

  async updateStatus(id: string, updateTaskStatusDto: UpdateTaskStatusDto) {
    const task = await this.findOne(id);

    // Capture GPS location if provided
    if (updateTaskStatusDto.locationLat && updateTaskStatusDto.locationLng) {
      task.gpsLocation = {
        lat: updateTaskStatusDto.locationLat,
        lng: updateTaskStatusDto.locationLng,
        timestamp: new Date(),
      };
    }

    // Track actual start time when task moves to IN_PROGRESS
    if (updateTaskStatusDto.status === TaskStatus.IN_PROGRESS && !task.actualStartTime) {
      task.actualStartTime = new Date();
    }

    // Track actual end time when task is completed
    if (updateTaskStatusDto.status === TaskStatus.SUBMITTED && !task.actualEndTime) {
      task.actualEndTime = new Date();
    }

    // Set completion time when task is closed
    if (updateTaskStatusDto.status === TaskStatus.CLOSED) {
      task.completedAt = new Date();
      if (!task.actualEndTime) {
        task.actualEndTime = new Date();
      }
    }

    task.status = updateTaskStatusDto.status;

    return this.taskRepository.save(task);
  }

  async assignTask(id: string, assignedToId: string) {
    const task = await this.findOne(id);
    task.assignedToId = assignedToId;
    task.status = TaskStatus.ASSIGNED;
    return this.taskRepository.save(task);
  }
}

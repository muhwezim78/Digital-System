import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Form } from './entities/form.entity';
import { Task, TaskStatus } from '../tasks/entities/task.entity';
import { SubmitFormDto } from './dto/submit-form.dto';
import { ApproveFormDto } from './dto/approve-form.dto';
import { FormSchemas, FormType } from './schemas';

@Injectable()
export class FormsService {
  constructor(
    @InjectRepository(Form)
    private formRepository: Repository<Form>,
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  /**
   * Get form schema by type
   */
  getFormSchema(type: string) {
    const formType = type as FormType;
    
    if (!FormSchemas[formType]) {
      throw new BadRequestException(`Invalid form type: ${type}. Valid types are: ${Object.keys(FormSchemas).join(', ')}`);
    }

    return FormSchemas[formType];
  }

  async submit(submitFormDto: SubmitFormDto) {
    const { taskId, formType, data, images, signatureUrl } = submitFormDto;

    // Verify task exists
    const task = await this.taskRepository.findOne({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Calculate score (simple example)
    const score = this.calculateScore(data);

    const form = this.formRepository.create({
      taskId,
      formType,
      data,
      images,
      signatureUrl,
      score,
    });

    const savedForm = await this.formRepository.save(form);

    // Update task status
    task.status = TaskStatus.SUBMITTED;
    await this.taskRepository.save(task);

    return savedForm;
  }

  async findByTask(taskId: string) {
    return this.formRepository.find({
      where: { taskId },
      order: { submittedAt: 'DESC' },
    });
  }

  async approve(formId: string, approveFormDto: ApproveFormDto) {
    const form = await this.formRepository.findOne({
      where: { id: formId },
      relations: ['task'],
    });

    if (!form) {
      throw new NotFoundException('Form not found');
    }

    form.isApproved = approveFormDto.isApproved;
    form.supervisorComments = approveFormDto.comments;
    form.supervisorSignature = approveFormDto.supervisorSignature;

    await this.formRepository.save(form);

    // Update task status
    if (approveFormDto.isApproved) {
      form.task.status = TaskStatus.APPROVED;
    } else {
      form.task.status = TaskStatus.IN_PROGRESS;
    }
    await this.taskRepository.save(form.task);

    return form;
  }

  private calculateScore(data: Record<string, any>): number {
    // Simple scoring logic - count completed checklist items
    let total = 0;
    let completed = 0;

    Object.values(data).forEach((value) => {
      if (typeof value === 'boolean') {
        total++;
        if (value) completed++;
      }
    });

    return total > 0 ? (completed / total) * 100 : 0;
  }
}

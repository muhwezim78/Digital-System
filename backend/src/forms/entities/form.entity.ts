import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Task } from '../../tasks/entities/task.entity';

@Entity('forms')
export class Form {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Task, (task) => task.forms)
  @JoinColumn({ name: 'task_id' })
  task: Task;

  @Column({ name: 'task_id' })
  taskId: string;

  @Column()
  formType: string;

  @Column({ type: 'jsonb' })
  data: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  images: string[];

  @Column({ nullable: true })
  signatureUrl: string;

  @Column({ nullable: true })
  supervisorSignature: string;

  @Column({ type: 'float', nullable: true })
  score: number;

  @Column({ default: false })
  isApproved: boolean;

  @Column({ type: 'text', nullable: true })
  supervisorComments: string;

  @CreateDateColumn()
  submittedAt: Date;
}

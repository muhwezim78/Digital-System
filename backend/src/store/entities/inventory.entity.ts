import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../common/entities/user.entity';

export enum InventoryStatus {
  IN_STORE = 'IN_STORE',
  ISSUED = 'ISSUED',
  DAMAGED = 'DAMAGED',
  LOST = 'LOST',
  RETURNED = 'RETURNED',
}

@Entity('inventory')
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  itemName: string;

  @Column({ unique: true })
  serialNumber: string;

  @Column({ nullable: true })
  qrCode: string;

  @Column({ nullable: true })
  model: string;

  @Column({
    type: 'enum',
    enum: InventoryStatus,
    default: InventoryStatus.IN_STORE,
  })
  status: InventoryStatus;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'current_holder_id' })
  currentHolder: User;

  @Column({ name: 'current_holder_id', nullable: true })
  currentHolderId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

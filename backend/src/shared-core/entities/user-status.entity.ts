import {
  Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

// table name kept as-is so existing rows survive
@Entity('admin_user_status')
export class UserStatus {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ default: true })
  isActive: boolean;

  @UpdateDateColumn()
  updatedAt: Date;
}
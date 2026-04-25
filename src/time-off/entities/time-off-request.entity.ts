import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type TimeOffRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

@Entity('time_off_requests')
export class TimeOffRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  employeeId: string;

  @Column()
  locationId: string;

  @Column({ type: 'float' })
  requestedDays: number;

  @Column({ type: 'varchar' })
  status: TimeOffRequestStatus;

  @Column({ type: 'varchar', nullable: true })
  rejectionReason?: string;

  @CreateDateColumn()
  createdAt: Date;
}

import { AccountType } from '../../account-type/models/account.type.model';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn,
    BaseEntity,
    JoinColumn,
} from 'typeorm';
import { AccountStatus } from '../enums/account.status.enum';
import { User } from './user.module';

@Entity('accounts')
export class Account extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true, nullable: false })
    accountNumber: string;

    @Column({ length: 100, nullable: false })
    accountName: string;

    @ManyToOne(() => AccountType, { eager: true })
    @JoinColumn({ name: 'account_type_id' })
    accountType: AccountType;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    openingBalance: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    closingBalance: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    currentBalance: number;

    @Column({
        type: 'enum',
        enum: AccountStatus,
        default: AccountStatus.ACTIVE,
    })
    accountStatus: AccountStatus;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    maximumCredit: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    maximumDebit: number;


    @Column({ name: 'user_id' })
    userId: string;

    @Column({ type: 'int', default: 1 })
    status: number;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}

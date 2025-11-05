import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    BaseEntity,
    CreateDateColumn,
    UpdateDateColumn,
    JoinColumn,
} from 'typeorm';
import { TransactionType } from '../../transaction-type/models/transaction.type.model';
import { Account } from '../../accounts/models/account.model';
import { TransactionStatus } from '../enums/transaction.enum';

@Entity('transaction')
export class Transaction extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => TransactionType, { eager: true })
    @JoinColumn({ name: 'transaction_type_id' })
    transactionType: TransactionType;

    @ManyToOne(() => Account, { eager: true })
    @JoinColumn({ name: 'debited_account_id' })
    debitedAccount: Account;

    @ManyToOne(() => Account, { eager: true })
    @JoinColumn({ name: 'credit_account_id' })
    creditAccount: Account;

    @Column({ type: 'decimal', precision: 18, scale: 2 })
    amount: number;

    @Column({ unique: true })
    referenceNumber: string;

    @Column({ type: 'enum', enum: TransactionStatus, default: TransactionStatus.PENDING })
    transactionStatus: TransactionStatus;

    @Column({ nullable: true })
    channelType: string;

    @Column()
    status: number;

    @Column({ nullable: true })
    approvedBy: string;

    @Column({ nullable: true })
    requestedBy: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    BaseEntity,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity('loan_types')
export class LoanType extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100, unique: true })
    name: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ type: 'decimal', precision: 5, scale: 2 })
    interestRate: number;

    @Column({ type: 'int' })
    minDurationMonths: number;

    @Column({ type: 'int' })
    maxDurationMonths: number;

    @Column({ type: 'decimal', precision: 18, scale: 2 })
    minAmount: number;

    @Column({ type: 'decimal', precision: 18, scale: 2 })
    maxAmount: number;

    @Column({ type: 'int', unique: true })
    loanTypeCode: number;

    @Column({ type: 'int', default: 1 })
    status: number;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
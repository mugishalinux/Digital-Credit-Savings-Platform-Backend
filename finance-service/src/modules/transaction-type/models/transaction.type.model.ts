import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    BaseEntity,
} from 'typeorm';

@Entity('transaction_type')
export class TransactionType extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100, unique: true, nullable: false })
    name: string;

    @Column({ length: 250, nullable: false })
    description: string;

    @Column({ type: 'int', default: 1 })
    status: number;

    @Column({ type: 'int', nullable: false })
    transactionTypeCode: number;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}

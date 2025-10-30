import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MaxLength } from 'class-validator';

export class TransactionTypeDto {
    @ApiProperty({
        example: 'deposit',
        description: 'Type of transaction (e.g., deposit, withdraw, refund, etc.)',
    })
    @IsNotEmpty()
    @MaxLength(100)
    name: string;

    @ApiProperty({
        example: 'Transaction for depositing money into account',
    })
    @IsNotEmpty()
    @MaxLength(250)
    description: string;


    @ApiProperty()
    @IsNotEmpty()
    transactionTypeCode: number;
}

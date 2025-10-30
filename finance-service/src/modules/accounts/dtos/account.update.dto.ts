import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsEnum, MaxLength, IsPositive, IsOptional } from 'class-validator';
import { AccountStatus } from '../enums/account.status.enum';

export class AccountUpdateDto {
    @ApiProperty({ example: 'John Doe', description: 'Account holder name' })
    @IsNotEmpty()
    @MaxLength(100)
    accountName: string;

    @ApiProperty({ example: 1, description: 'Account Type ID' })
    @IsNumber()
    @IsPositive()
    accountTypeId: number;

    @ApiProperty({ example: 5000.0, description: 'Maximum Credit Limit' })
    @IsNumber()
    @IsPositive()
    maximumCredit: number;

    @ApiProperty({ example: 2000.0, description: 'Maximum Debit Limit' })
    @IsNumber()
    @IsPositive()
    maximumDebit: number;

    @ApiProperty({ enum: AccountStatus, example: AccountStatus.ACTIVE })
    @IsEnum(AccountStatus)
    accountStatus: AccountStatus;

    @ApiProperty({ description: 'User ID associated with the account' })
    @IsNotEmpty()
    userId: number;

    @ApiProperty({ example: true, required: false, description: 'If true, force account number regeneration' })
    @IsOptional()
    regenerateAccountNumber?: boolean;
}

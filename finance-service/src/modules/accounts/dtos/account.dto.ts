import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsEnum, MaxLength, IsPositive } from 'class-validator';
import { AccountStatus } from '../enums/account.status.enum';

export class AccountDto {
    @ApiProperty({ example: 'John Doe', description: 'Account holder name' })
    @IsNotEmpty()
    @MaxLength(100)
    accountName: string;

    @ApiProperty({ example: 1, description: 'Account Type ID' })
    @IsNumber()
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

    @ApiProperty({ description: 'User ID' })
    @IsNotEmpty()
    userId: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { TransactionStatus } from '../enums/transaction.enum';

export class TransactionDto {
  @ApiProperty({ example: 'DEP', description: 'Transaction Type ID or Code' })
  @IsNumber()
  transactionTypeId: number;

  @ApiProperty({ example: 'ACC-0000123', description: 'Debited account number' })
  @IsString()
  @IsNotEmpty()
  debitedAccountNumber: string;

  @ApiProperty({ example: 'ACC-0000456', description: 'Credited account number' })
  @IsString()
  @IsNotEmpty()
  creditAccountNumber: string;

  @ApiProperty({ example: 10000, description: 'Transaction amount' })
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiProperty({ example: 'WEB', description: 'Transaction channel e.g. Web, Kiosk, POS' })
  @IsString()
  channelType: string;

  @ApiProperty({ example: 'uuid-user-1', description: 'User requesting the transaction' })
  requestedBy: string;

  @ApiProperty({ example: 'uuid-admin-1', description: 'User approving the transaction', required: false })
  @IsOptional()
  approvedBy?: string;

  @ApiProperty({ enum: TransactionStatus, example: TransactionStatus.PENDING })
  @IsEnum(TransactionStatus)
  @IsOptional()
  transactionStatus?: TransactionStatus;
}

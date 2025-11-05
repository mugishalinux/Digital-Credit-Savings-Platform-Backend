import { IsNotEmpty, IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoanTypeUpdateDto {
    @ApiProperty({ example: 'Personal Loan' })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({ example: 'Short-term personal loan for individuals' })
    @IsOptional()
    @IsString()
    description: string;

    @ApiProperty({ example: 5.5 })
    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    @Max(100)
    interestRate: number;

    @ApiProperty({ example: 6 })
    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    minDurationMonths: number;

    @ApiProperty({ example: 60 })
    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    maxDurationMonths: number;

    @ApiProperty({ example: 1000 })
    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    minAmount: number;

    @ApiProperty({ example: 100000 })
    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    maxAmount: number;

    @ApiProperty({ example: 1001 })
    @IsNotEmpty()
    @IsNumber()
    loanTypeCode: number;
}
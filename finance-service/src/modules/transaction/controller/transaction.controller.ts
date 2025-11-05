import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { TransactionService } from '../service/transaction.service';
import { TransactionDto } from '../dto/transaction.dto';
import { AuthGuarded } from 'src/modules/auth/roles.decorator';
import { RoleEnum } from 'src/modules/account-type/enums/roles.enum';


@ApiTags('Transactions')
@Controller({ version: '1', path: '/transactions' })
export class TransactionController {
    constructor(private readonly transactionService: TransactionService) {

    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @Post('create')
    async createTransaction(@Body() dto: TransactionDto) {
        return this.transactionService.createTransaction(dto);
    }

    @Get()
    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @ApiQuery({ required: false, name: "pageNumber" })
    @ApiQuery({ required: false, name: "pageSize" })
    async getAllTransactions(@Query("pageNumber") pageNumber: number,
        @Query("pageSize") pageSize: number,) {
        return this.transactionService.getAllTransactions(pageSize, pageNumber);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @Get('users/:userId')
    async getAllTransactionByUserId(@Param('userId') userId: string) {
        return await this.transactionService.getAllTransactionByUserId(userId);
    }


    @Get(':id')
    async getTransactionById(@Param('id') id: number) {
        return this.transactionService.getTransactionById(id);
    }
}

// src/modules/transaction-type/controller/transaction.type.controller.ts
import {
    Controller,
    Post,
    Body,
    Put,
    Param,
    Get,
    Delete,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TransactionTypeService } from '../service/transaction.type.service';
import { AuthGuarded } from '../../auth/roles.decorator';
import { TransactionTypeDto } from '../dtos/transaction.type.dto';
import { RoleEnum } from '../../account-type/enums/roles.enum';

@ApiTags('transaction-type')
@Controller({ version: '1', path: '/transaction-type' })
export class TransactionTypeController {
    constructor(private readonly transactionTypeService: TransactionTypeService) { }

    @AuthGuarded(RoleEnum.ADMIN)
    @Post('createTransactionType')
    async createTransactionType(@Body() dto: TransactionTypeDto) {
        return this.transactionTypeService.createTransactionType(dto);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Put('updateTransactionType/:id')
    async updateTransactionType(
        @Param('id') id: number,
        @Body() dto: TransactionTypeDto,
    ) {
        return this.transactionTypeService.updateTransactionType(id, dto);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @Get('getAllTransactionTypes')
    async getAllTransactionTypes() {
        return this.transactionTypeService.getAllTransactionTypes();
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @Get(':id')
    async getSingleTransactionType(@Param('id') id: number) {
        return this.transactionTypeService.getSingleTransactionType(id);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Delete(':id')
    async deleteTransactionType(@Param('id') id: number) {
        return this.transactionTypeService.deleteTransactionType(id);
    }
}

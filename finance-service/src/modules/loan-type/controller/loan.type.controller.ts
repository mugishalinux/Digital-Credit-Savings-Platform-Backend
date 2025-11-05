import {
    Controller,
    Post,
    Get,
    Put,
    Delete,
    Body,
    Param,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { LoanTypeService } from '../service/loan.type.service';
import { LoanTypeDto } from '../dtos/loan.type.dto';
import { LoanTypeUpdateDto } from '../dtos/loan.type.update.dto';
import { AuthGuarded } from 'src/modules/auth/roles.decorator';
import { RoleEnum } from 'src/modules/account-type/enums/roles.enum';

@ApiTags('loan-type')
@ApiBearerAuth()
@Controller({ version: '1', path: '/loan-type' })
export class LoanTypeController {
    constructor(private readonly loanTypeService: LoanTypeService) { }

    @AuthGuarded(RoleEnum.ADMIN)
    @Post('create')
    async createLoanType(@Body() dto: LoanTypeDto) {
        return this.loanTypeService.createLoanType(dto);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER, RoleEnum.CASHIER)
    @Get()
    async getAllLoanTypes() {
        return this.loanTypeService.getAllLoanTypes();
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER, RoleEnum.CASHIER)
    @Get(':id')
    async getLoanTypeById(@Param('id') id: number) {
        return this.loanTypeService.getLoanTypeById(id);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Put('update/:id')
    async updateLoanType(@Param('id') id: number, @Body() dto: LoanTypeUpdateDto) {
        return this.loanTypeService.updateLoanType(id, dto);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Delete(':id')
    async deleteLoanType(@Param('id') id: number) {
        return this.loanTypeService.deleteLoanType(id);
    }
}
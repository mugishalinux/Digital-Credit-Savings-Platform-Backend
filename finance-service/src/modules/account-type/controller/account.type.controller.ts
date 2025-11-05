// account-type.controller.ts
import { Controller, Post, Body, Put, Param, Get, Delete } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AccountTypeService } from '../service/account.type.service';
import { AccountTypeDto } from '../dto/account.type.dto';
import { AuthGuarded } from 'src/modules/auth/roles.decorator';
import { RoleEnum } from '../enums/roles.enum';



@ApiTags('account-type')
@Controller({ version: "1", path: "/account-type" })
export class AccountTypeController {
    constructor(private readonly accountTypeService: AccountTypeService) { }

    @AuthGuarded(RoleEnum.ADMIN)
    @Post('createAccountType')
    async createAccountType(@Body() dto: AccountTypeDto) {
        return this.accountTypeService.createAccountType(dto);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Put('updateAccountType/:id')
    async updateAccountType(@Param('id') id: number, @Body() dto: AccountTypeDto) {
        return this.accountTypeService.updateAccountType(id, dto);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @Get('getAllAccountTypes')
    async getAllAccountTypes() {
        return this.accountTypeService.getAllAccountTypes();
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Get(':id')
    async getSingleAccountType(@Param('id') id: number) {
        return this.accountTypeService.getSingleAccountType(id);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Delete(':id')
    async deleteAccountType(@Param('id') id: number) {
        return this.accountTypeService.deleteAccountType(id);
    }
}

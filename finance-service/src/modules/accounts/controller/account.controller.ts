// src/modules/account/controller/account.controller.ts
import {
    Controller,
    Post,
    Body,
    Put,
    Param,
    Request,
    Get,
    Delete,
    Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AccountService } from '../service/account.service';
import { AccountDto } from '../dtos/account.dto';
import { AccountUpdateDto } from '../dtos/account.update.dto';
import { AuthGuarded } from 'src/modules/auth/roles.decorator';
import { RoleEnum } from '../../account-type/enums/roles.enum';



@ApiTags('account')
@Controller({ version: '1', path: '/account' })
export class AccountController {
    constructor(private readonly accountService: AccountService) { }
    @Post('createAccount')
    @AuthGuarded(RoleEnum.CUSTOMER)
    async createAccount(@Body() dto: AccountDto, @Request() req) {
        const token = req.headers.authorization?.split(' ')[1];
        return this.accountService.createAccount(dto, token);
    }


    @ApiBearerAuth()
    @AuthGuarded(RoleEnum.ADMIN)
    @Get()
    @ApiQuery({ required: false, name: "pageNumber" })
    @ApiQuery({ required: false, name: "pageSize" })
    @ApiQuery({ required: false, name: "search" })

    async getAllAccounts(
        @Request() req,
        @Query("pageNumber") pageNumber: number,
        @Query("pageSize") pageSize: number,
    ) {
        return this.accountService.getAllAccounts(pageSize, pageNumber);
    }
    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @Get(':id')
    async getAccountById(@Param('id') id: number) {
        return this.accountService.getAccountById(id);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Put('updateAccount/:id')
    async updateAccount(@Param('id') id: number, @Body() dto: AccountUpdateDto) {
        return this.accountService.updateAccount(id, dto);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Delete(':id')
    async deleteAccount(@Param('id') id: number) {
        return this.accountService.deleteAccount(id);
    }
}

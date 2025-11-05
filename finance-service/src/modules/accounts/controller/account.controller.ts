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
    @AuthGuarded(RoleEnum.CUSTOMER, RoleEnum.ADMIN)
    async createAccount(@Body() dto: AccountDto, @Request() req) {
        const token = req.headers.authorization?.split(' ')[1];
        return this.accountService.createAccount(dto, token);
    }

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

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER, RoleEnum.CASHIER)
    @Get("accounts-by-userId/:userId")
    @ApiQuery({ required: false, name: "pageNumber" })
    @ApiQuery({ required: false, name: "pageSize" })
    async getAllAccountsByUserId(
        @Param('userId') userId: string,
        @Request() req,
        @Query("pageNumber") pageNumber: number,
        @Query("pageSize") pageSize: number,
    ) {
        return this.accountService.getAllAccountsByUserId(userId, pageSize, pageNumber);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER, RoleEnum.CASHIER)
    @Get('deposits/:accountNumber')
    async getTotalDepositsByAccountNumber(@Param('accountNumber') accountNumber: string) {
        return this.accountService.getTotalDepositsByAccountNumber(accountNumber);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER, RoleEnum.CASHIER)
    @Get('withdrawals/:accountNumber')
    async getTotalWithdrawalsByAccountNumber(@Param('accountNumber') accountNumber: string) {
        return this.accountService.getTotalWithdrawalsByAccountNumber(accountNumber);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @Get('transactions/:accountNumber')
    async getTotalTransactionsByAccountNumber(@Param('accountNumber') accountNumber: string) {
        return this.accountService.getTotalTransactionsByAccountNumber(accountNumber);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER, RoleEnum.CASHIER)
    @Get('monthly-data/:transactionTypeId')
    @ApiQuery({ required: false, name: "accountNumber" })
    async getLast6MonthsDataByTransactionType(
        @Param('transactionTypeId') transactionTypeId: number,
        @Query('accountNumber') accountNumber?: string
    ) {
        return this.accountService.getLast6MonthsDataByTransactionType(transactionTypeId, accountNumber);
    }

    @AuthGuarded(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
    @Get('recent-transactions/:accountNumber')
    async getLast5TransactionsByAccountNumber(@Param('accountNumber') accountNumber: string) {
        return this.accountService.getLast5TransactionsByAccountNumber(accountNumber);
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Get('admin/total-users')
    async getTotalUsersCount() {
        return this.accountService.getTotalUsersCount();
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Get('admin/total-transactions')
    async getTotalTransactionsCount() {
        return this.accountService.getTotalTransactionsCount();
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Get('admin/total-accounts')
    async getTotalAccountsCount() {
        return this.accountService.getTotalAccountsCount();
    }

    @AuthGuarded(RoleEnum.ADMIN)
    @Get('admin/dashboard-summary')
    async getAdminDashboardSummary() {
        return this.accountService.getAdminDashboardSummary();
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
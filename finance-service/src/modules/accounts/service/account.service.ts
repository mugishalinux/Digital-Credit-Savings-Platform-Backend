import {
    Injectable,
    BadRequestException,
    ForbiddenException,
    HttpStatus,
} from '@nestjs/common';
import { Account } from '../models/account.model';
import { AccountDto } from '../dtos/account.dto';
import { AccountUpdateDto } from '../dtos/account.update.dto';
import { AccountType } from '../../account-type/models/account.type.model';
import { TransactionType } from '../../transaction-type/models/transaction.type.model';
import { ResponseService } from 'src/modules/response/response.service';
import { Not } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { FilterHelper } from '../helpers/filter.helper';
import { Transaction } from 'src/modules/transaction/model/transaction.model';

@Injectable()
export class AccountService {
    constructor(
        private readonly httpService: HttpService,
        private readonly response: ResponseService,
        private readonly filter: FilterHelper,
    ) { }

    async createAccount(dto: AccountDto, token?: string) {
        const userServiceBaseUrl = process.env.AUTH_SERVICE_URL;
        const url = `${userServiceBaseUrl}/api/v1/users/user-details/${dto.userId}`;
        console.log(url);
        const headers: Record<string, string> = { Accept: '*/*' };
        if (token) headers.Authorization = `Bearer ${token}`;
        let userData: any;

        try {
            const response = await firstValueFrom(this.httpService.get(url, { headers }));
            if (response.data?.data) {
                userData = response.data.data;
            } else {
                throw new BadRequestException(`Invalid user service response`);
            }
        } catch (error: any) {
            if (error.response?.status === 403) {
                throw new ForbiddenException('Forbidden: user service denied access');
            }
            if (error.response?.status === 400) {
                throw new BadRequestException('User not found in user service');
            }
            throw new BadRequestException(`Failed to reach user-service: ${error.message}`);
        }

        const accountType = await AccountType.findOne({
            where: { id: dto.accountTypeId },
        });
        if (!accountType) {
            throw new BadRequestException(`Account type with id ${dto.accountTypeId} not found`);
        }

        const userAccountsCount = await Account.count({
            where: { userId: userData.id, status: Not(8) }
        });

        const randomPart = Math.floor(10000000 + Math.random() * 90000000);
        const nextSequence = (userAccountsCount + 1).toString().padStart(3, '0');
        const accountNumber = `${accountType.accountTypeCode}${randomPart}${nextSequence}`;

        const account = new Account();
        account.accountNumber = accountNumber;
        account.accountName = dto.accountName;
        account.accountType = accountType;
        account.userId = userData.id as any;
        account.accountStatus = dto.accountStatus;
        account.maximumCredit = dto.maximumCredit;
        account.maximumDebit = dto.maximumDebit;
        account.openingBalance = 0;
        account.closingBalance = 0;
        account.currentBalance = 0;

        try {
            const saved = await account.save();
            return this.response.postResponse(saved.id);
        } catch (error: any) {
            throw new BadRequestException(`Saving account failed: ${error.message || error}`);
        }
    }

    async getAllAccounts(pageSize: number, pageNumber: number) {
        try {
            const accounts = await this.filter.paginate(
                Account,
                pageSize || 10,
                pageNumber || 1,
                { status: Not(8) },
            );
            return accounts;
        } catch (e) {
            console.error("Failed to retrieve all accounts:", e);
            throw new BadRequestException(
                `Error occurred while retrieving accounts: ${e.message}`,
            );
        }
    }

    async getAllAccountsByUserId(userId: string, pageSize: number, pageNumber: number) {
        try {
            const accounts = await Account.find({ where: { userId, status: Not(8) } });
            return accounts;
        } catch (e) {
            console.error("Failed to retrieve all accounts:", e);
            throw new BadRequestException(
                `Error occurred while retrieving accounts: ${e.message}`,
            );
        }
    }

    async getAccountById(id: number) {
        const account = await Account.findOne({ where: { id, status: Not(8) } });
        if (!account) throw new BadRequestException(`Account with ID ${id} not found`);

        return this.response.customRespose("success", HttpStatus.OK, account);
    }

    async updateAccount(id: number, dto: AccountUpdateDto) {
        const account = await Account.findOne({ where: { id, status: Not(8) } });
        if (!account) {
            throw new BadRequestException(`Account with ID ${id} not found`);
        }

        const accountType = await AccountType.findOne({ where: { id: dto.accountTypeId } });
        if (!accountType) {
            throw new BadRequestException(`Account type with id ${dto.accountTypeId} not found`);
        }

        const shouldRegenerate =
            account.accountType.id !== accountType.id || dto.regenerateAccountNumber === true;

        if (shouldRegenerate) {
            const userAccountsCount = await Account.count({
                where: { userId: account.userId, status: Not(8) }
            });

            const randomPart = Math.floor(10000000 + Math.random() * 90000000);
            const nextSequence = userAccountsCount.toString().padStart(3, '0');
            account.accountNumber = `${accountType.accountTypeCode}${randomPart}${nextSequence}`;
        }

        account.accountName = dto.accountName;
        account.accountStatus = dto.accountStatus;
        account.accountType = accountType;
        account.maximumCredit = dto.maximumCredit;
        account.maximumDebit = dto.maximumDebit;

        try {
            await Account.update(id, account);
            return this.response.updateResponse(id);
        } catch (error: any) {
            throw new BadRequestException(`Updating account failed: ${error.message || error}`);
        }
    }

    async deleteAccount(id: number) {
        const account = await Account.findOne({ where: { id, status: Not(8) } });
        if (!account) throw new BadRequestException(`Account with ID ${id} not found`);
        account.status = 8;

        try {
            await Account.update(account.id, account);
            return this.response.deleteResponse(account.id);
        } catch (error) {
            throw new BadRequestException(`Deleting account failed: ${error.message}`);
        }
    }

    async getTotalDepositsByAccountNumber(accountNumber: string) {
        try {
            const account = await Account.findOne({
                where: { accountNumber, status: Not(8) }
            });

            if (!account) {
                throw new BadRequestException(`Account with number ${accountNumber} not found`);
            }

            const result = await Transaction
                .createQueryBuilder('t')
                .leftJoin('t.transactionType', 'tt')
                .select('COALESCE(SUM(t.amount), 0)', 'totalDeposits')
                .addSelect('COUNT(t.id)', 'depositCount')
                .where('t.credit_account_id = :accountId', { accountId: account.id })
                .andWhere('tt.transactionTypeCode = :code', { code: 100 })
                .andWhere('t.status != :status', { status: 8 })
                .getRawOne();

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                {
                    accountNumber: account.accountNumber,
                    accountName: account.accountName,
                    totalDeposits: parseFloat(result?.totalDeposits || '0'),
                    depositCount: parseInt(result?.depositCount || '0'),
                }
            );
        } catch (error) {
            throw new BadRequestException(`Failed to get deposits: ${error.message}`);
        }
    }

    async getTotalWithdrawalsByAccountNumber(accountNumber: string) {
        try {
            const account = await Account.findOne({
                where: { accountNumber, status: Not(8) }
            });

            if (!account) {
                throw new BadRequestException(`Account with number ${accountNumber} not found`);
            }

            const result = await Transaction
                .createQueryBuilder('t')
                .leftJoin('t.transactionType', 'tt')
                .select('COALESCE(SUM(t.amount), 0)', 'totalWithdrawals')
                .addSelect('COUNT(t.id)', 'withdrawalCount')
                .where('t.debited_account_id = :accountId', { accountId: account.id })
                .andWhere('tt.transactionTypeCode = :code', { code: 101 })
                .andWhere('t.status != :status', { status: 8 })
                .getRawOne();

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                {
                    accountNumber: account.accountNumber,
                    accountName: account.accountName,
                    totalWithdrawals: parseFloat(result?.totalWithdrawals || '0'),
                    withdrawalCount: parseInt(result?.withdrawalCount || '0'),
                }
            );
        } catch (error) {
            throw new BadRequestException(`Failed to get withdrawals: ${error.message}`);
        }
    }

    async getTotalTransactionsByAccountNumber(accountNumber: string) {
        try {
            const account = await Account.findOne({
                where: { accountNumber, status: Not(8) }
            });

            if (!account) {
                throw new BadRequestException(`Account with number ${accountNumber} not found`);
            }

            const result = await Transaction
                .createQueryBuilder('t')
                .select('COUNT(t.id)', 'totalTransactions')
                .addSelect(
                    'COALESCE(SUM(CASE WHEN t.debited_account_id = :accountId THEN t.amount ELSE 0 END), 0)',
                    'totalDebits'
                )
                .addSelect(
                    'COALESCE(SUM(CASE WHEN t.credit_account_id = :accountId THEN t.amount ELSE 0 END), 0)',
                    'totalCredits'
                )
                .where('(t.debited_account_id = :accountId OR t.credit_account_id = :accountId)', { accountId: account.id })
                .andWhere('t.status != :status', { status: 8 })
                .getRawOne();

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                {
                    accountNumber: account.accountNumber,
                    accountName: account.accountName,
                    totalTransactions: parseInt(result?.totalTransactions || '0'),
                    totalDebits: parseFloat(result?.totalDebits || '0'),
                    totalCredits: parseFloat(result?.totalCredits || '0'),
                    netAmount: parseFloat(result?.totalCredits || '0') - parseFloat(result?.totalDebits || '0'),
                }
            );
        } catch (error) {
            throw new BadRequestException(`Failed to get transactions: ${error.message}`);
        }
    }

    async getLast6MonthsDataByTransactionType(transactionTypeId: number, accountNumber?: string) {
        try {
            const transactionType = await TransactionType.findOne({
                where: { id: transactionTypeId }
            });

            if (!transactionType) {
                throw new BadRequestException(`Transaction type with id ${transactionTypeId} not found`);
            }

            let accountId: number | undefined;

            if (accountNumber) {
                const account = await Account.findOne({
                    where: { accountNumber, status: Not(8) }
                });

                if (!account) {
                    throw new BadRequestException(`Account with number ${accountNumber} not found`);
                }

                accountId = account.id;
            }

            const now = new Date();
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(now.getMonth() - 5);
            sixMonthsAgo.setDate(1);
            sixMonthsAgo.setHours(0, 0, 0, 0);

            const queryBuilder = Transaction
                .createQueryBuilder('t')
                .select("DATE_FORMAT(t.created_at, '%M')", 'month')
                .addSelect("MONTH(t.created_at)", 'monthNumber')
                .addSelect("YEAR(t.created_at)", 'year')
                .addSelect('COALESCE(SUM(t.amount), 0)', 'total')
                .where('t.transaction_type_id = :transactionTypeId', { transactionTypeId })
                .andWhere('t.created_at >= :sixMonthsAgo', { sixMonthsAgo })
                .andWhere('t.status != :status', { status: 8 });

            if (accountId !== undefined) {
                queryBuilder.andWhere(
                    '(t.debited_account_id = :accountId OR t.credit_account_id = :accountId)',
                    { accountId }
                );
            }

            const result = await queryBuilder
                .groupBy("DATE_FORMAT(t.created_at, '%M')")
                .addGroupBy("MONTH(t.created_at)")
                .addGroupBy("YEAR(t.created_at)")
                .orderBy('year', 'ASC')
                .addOrderBy('monthNumber', 'ASC')
                .getRawMany();

            const monthNames = [
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
            ];

            const last6Months: Array<{ name: string; Total: number }> = [];

            for (let i = 5; i >= 0; i--) {
                const date = new Date();
                date.setMonth(now.getMonth() - i);

                const monthNumber = date.getMonth() + 1;
                const year = date.getFullYear();
                const monthName = monthNames[date.getMonth()];

                const existingData = result.find(
                    row => parseInt(row.monthNumber) === monthNumber && parseInt(row.year) === year
                );

                last6Months.push({
                    name: monthName,
                    Total: existingData ? parseFloat(existingData.total) : 0
                });
            }

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                {
                    transactionType: transactionType.name,
                    accountNumber: accountNumber || 'All Accounts',
                    data: last6Months
                }
            );
        } catch (error) {
            throw new BadRequestException(`Failed to get monthly data: ${error.message}`);
        }
    }

    async getLast5TransactionsByAccountNumber(accountNumber: string) {
        try {
            const account = await Account.findOne({
                where: { accountNumber, status: Not(8) }
            });

            if (!account) {
                throw new BadRequestException(`Account with number ${accountNumber} not found`);
            }

            const transactions = await Transaction
                .createQueryBuilder('t')
                .leftJoinAndSelect('t.transactionType', 'tt')
                .leftJoinAndSelect('t.debitedAccount', 'debitAccount')
                .leftJoinAndSelect('t.creditAccount', 'creditAccount')
                .where('(t.debited_account_id = :accountId OR t.credit_account_id = :accountId)', { accountId: account.id })
                .andWhere('t.status != :status', { status: 8 })
                .orderBy('t.created_at', 'DESC')
                .take(5)
                .getMany();

            const formattedTransactions = transactions.map(t => ({
                id: t.id,
                referenceNumber: t.referenceNumber,
                transactionType: t.transactionType.name,
                amount: parseFloat(t.amount.toString()),
                type: t.debitedAccount.id === account.id ? 'DEBIT' : 'CREDIT',
                fromAccount: t.debitedAccount.accountNumber,
                toAccount: t.creditAccount.accountNumber,
                status: t.transactionStatus,
                date: t.created_at,
            }));

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                {
                    accountNumber: account.accountNumber,
                    accountName: account.accountName,
                    transactions: formattedTransactions
                }
            );
        } catch (error) {
            throw new BadRequestException(`Failed to get recent transactions: ${error.message}`);
        }
    }

    async getTotalUsersCount() {
        try {
            const userServiceBaseUrl = process.env.AUTH_SERVICE_URL;
            const url = `${userServiceBaseUrl}/api/v1/users/total-count`;

            const response = await firstValueFrom(
                this.httpService.get(url, {
                    headers: { Accept: '*/*' }
                })
            );

            const totalUsers = response.data?.total || 0;

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                { totalUsers }
            );
        } catch (error) {
            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                { totalUsers: 0 }
            );
        }
    }

    async getTotalTransactionsCount() {
        try {
            const totalTransactions = await Transaction.count({
                where: { status: Not(8) }
            });

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                { totalTransactions }
            );
        } catch (error) {
            throw new BadRequestException(`Failed to get total transactions: ${error.message}`);
        }
    }

    async getTotalAccountsCount() {
        try {
            const totalAccounts = await Account.count({
                where: { status: Not(8) }
            });

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                { totalAccounts }
            );
        } catch (error) {
            throw new BadRequestException(`Failed to get total accounts: ${error.message}`);
        }
    }

    async getAdminDashboardSummary() {
        try {
            const totalAccounts = await Account.count({
                where: { status: Not(8) }
            });

            const transactionStats = await Transaction
                .createQueryBuilder('t')
                .select('COUNT(t.id)', 'totalTransactions')
                .addSelect('COALESCE(SUM(t.amount), 0)', 'totalTransactionAmount')
                .where('t.status != :status', { status: 8 })
                .getRawOne();

            let totalUsers = 0;
            try {
                const userServiceBaseUrl = process.env.AUTH_SERVICE_URL;
                const url = `${userServiceBaseUrl}/api/v1/users/total-count`;
                const response = await firstValueFrom(
                    this.httpService.get(url, { headers: { Accept: '*/*' } })
                );
                totalUsers = response.data?.total || 0;
            } catch (error) {
                console.warn('Could not fetch users count:', error.message);
            }

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                {
                    totalUsers,
                    totalAccounts,
                    totalTransactions: parseInt(transactionStats?.totalTransactions || '0'),
                    totalTransactionAmount: parseFloat(transactionStats?.totalTransactionAmount || '0'),
                }
            );
        } catch (error) {
            throw new BadRequestException(`Failed to get dashboard summary: ${error.message}`);
        }
    }
}
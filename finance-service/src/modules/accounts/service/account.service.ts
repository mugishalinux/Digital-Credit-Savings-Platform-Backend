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
import { ResponseService } from 'src/modules/response/response.service';
import { Not } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { FilterHelper } from '../helpers/filter.helper';
@Injectable()
export class AccountService {
    constructor(private readonly httpService: HttpService, private readonly response: ResponseService, private readonly filter: FilterHelper,) { }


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
                { status: Not(2) },
            );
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
}

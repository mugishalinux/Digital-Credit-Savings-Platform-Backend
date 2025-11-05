import { BadRequestException, Injectable } from '@nestjs/common';
import { TransactionDto } from '../dto/transaction.dto';
import { TransactionType } from '../../transaction-type/models/transaction.type.model';
import { Account } from '../../accounts/models/account.model';
import { ResponseService } from '../../response/response.service';
import { Transaction } from '../model/transaction.model';
import { TransactionStatus } from '../enums/transaction.enum';
import { HelperService } from '../helper/helper.service';
import { DataSource, Not } from 'typeorm';
import { FilterHelper } from 'src/modules/helpers/filter.helper';

@Injectable()
export class TransactionService {
    constructor(private readonly response: ResponseService, private readonly filter: FilterHelper, private readonly helperService: HelperService) { }

    async createTransaction(dto: TransactionDto) {
        try {
            const transactionType = await TransactionType.findOne({
                where: { id: dto.transactionTypeId },
            });
            if (!transactionType)
                throw new BadRequestException('Transaction type not found');

            const debitAccount = await Account.findOne({
                where: { accountNumber: dto.debitedAccountNumber },
                relations: ['accountType'],
            });
            const creditAccount = await Account.findOne({
                where: { accountNumber: dto.creditAccountNumber },
                relations: ['accountType'],
            });

            if (!debitAccount || !creditAccount)
                throw new BadRequestException('Invalid account number(s) provided');

            const amount = Number(dto.amount);
            const debitBalance = Number(debitAccount.currentBalance);
            const creditBalance = Number(creditAccount.currentBalance);

            if (amount <= 0)
                throw new BadRequestException('Transaction amount must be positive');

            // 4️⃣ Allow negative balance only if accountTypeCode === 100
            const canGoNegative = debitAccount.accountType?.accountTypeCode === 100;
            if (!canGoNegative && debitBalance < amount) {
                throw new BadRequestException(
                    `Insufficient funds: this account type (${debitAccount.accountType.name}) cannot go negative.`,
                );
            }

            const newDebitBalance = Number((debitBalance - amount).toFixed(2));
            const newCreditBalance = Number((creditBalance + amount).toFixed(2));

            debitAccount.currentBalance = newDebitBalance;
            creditAccount.currentBalance = newCreditBalance;

            await debitAccount.save();
            await creditAccount.save();

            const transaction = new Transaction();
            transaction.transactionType = transactionType;
            transaction.debitedAccount = debitAccount;
            transaction.creditAccount = creditAccount;
            transaction.amount = amount;
            transaction.referenceNumber = this.helperService.generateReferenceNumber();
            transaction.channelType = dto.channelType;
            transaction.requestedBy = dto.requestedBy;
            transaction.transactionStatus = TransactionStatus.SUCCESS;

            await transaction.save();

            return this.response.postResponse(transaction.id);
        } catch (err) {
            console.error('Transaction failed:', err);
            throw new BadRequestException('Transaction Failed: ' + err.message);
        }
    }
    async getAllTransactionByUserId(userId: string): Promise<Transaction[]> {
        try {
            const transactions = await Transaction.createQueryBuilder('transaction')
                .leftJoinAndSelect('transaction.transactionType', 'transactionType')
                .leftJoinAndSelect('transaction.debitedAccount', 'debitedAccount')
                .leftJoinAndSelect('transaction.creditAccount', 'creditAccount')
                .where('debitedAccount.userId = :userId', { userId })
                .orWhere('creditAccount.userId = :userId', { userId })
                .orderBy('transaction.created_at', 'DESC')
                .getMany();

            return transactions;
        } catch (e) {
            throw new BadRequestException(e.message);
        }
    }

    async getAllTransactions(pageSize: number, pageNumber: number) {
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

    async getTransactionById(id: number) {
        const transaction = await Transaction.findOne({ where: { id } });
        if (!transaction) throw new BadRequestException(`Transaction not found`);
        // return this.response.fetchResponse(transaction);
    }
}

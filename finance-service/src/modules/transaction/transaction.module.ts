import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResponseService } from '../response/response.service';
import { HelperModule } from '../helpers/helper.module';
import { HelperService } from './helper/helper.service';
import { FilterHelper } from '../helpers/filter.helper';
import { TransactionController } from './controller/transaction.controller';
import { TransactionService } from './service/transaction.service';
import { Transaction } from './model/transaction.model';
import { Account } from '../accounts/models/account.model';
import { TransactionType } from '../transaction-type/models/transaction.type.model';

@Module({
    imports: [
        HttpModule.register({ timeout: 10000, maxRedirects: 5 }),
        HelperModule,
        TypeOrmModule.forFeature([Transaction, Account, TransactionType]),
    ],
    controllers: [TransactionController],
    providers: [
        ResponseService,
        TransactionService,
        HelperService,
        FilterHelper,
    ],
})
export class TransactionModule { }

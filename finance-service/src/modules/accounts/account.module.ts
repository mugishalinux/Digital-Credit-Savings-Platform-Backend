import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AccountController } from './controller/account.controller';
import { AccountService } from './service/account.service';
import { ResponseService } from '../response/response.service';
import { AccountTypeModule } from '../account-type/account.type.module';
import { AuthModule } from '../auth/auth.module';
import { FilterHelper } from './helpers/filter.helper';

@Module({
  imports: [
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
    AccountTypeModule,
    AuthModule,
    FilterHelper
  ],
  controllers: [AccountController],
  providers: [AccountService, ResponseService, FilterHelper],
})
export class AccountModule { }

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DatabaseConnectionService } from "./config/db";
import { ScheduleModule } from "@nestjs/schedule";
import { BullModule } from "@nestjs/bull";
import { PassportModule } from "@nestjs/passport";
import { JwtModule } from "@nestjs/jwt";
import { HelperModule } from "./modules/helpers/helper.module";
import { AuthModule } from "./modules/auth/auth.module";
import { AccountTypeModule } from "./modules/account-type/account.type.module";
import { AccountType } from "./modules/account-type/models/account.type.model";
import { TransactionType } from "./modules/transaction-type/models/transaction.type.model";
import { AccountModule } from "./modules/accounts/account.module";
import { TransactionTypeModule } from "./modules/transaction-type/transaction.type.module";
import { Account } from "./modules/accounts/models/account.model";
import { TransactionModule } from "./modules/transaction/transaction.module";
import { Transaction } from "./modules/transaction/model/transaction.model";
import { LoanTypeModule } from "./modules/loan-type/loan.type.module";
import { LoanType } from "./modules/loan-type/models/loan.type.model";
@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT),
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_DB,
      entities: [AccountType, TransactionType, Account, Transaction, LoanType],
      logging: false,
      synchronize: true,
      // logging:true
    }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT!),
        password: process.env.REDIS_PASSWORD,
      },
    }),

    BullModule.registerQueue({
      name: process.env.QUEUE_NAME,
    }),
    HelperModule,
    AuthModule,
    AccountTypeModule,
    TransactionTypeModule,
    AccountModule,
    HelperModule,
    TransactionModule,
    LoanTypeModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
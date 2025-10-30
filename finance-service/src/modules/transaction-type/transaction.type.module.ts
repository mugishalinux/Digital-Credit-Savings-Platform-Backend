import { Module } from '@nestjs/common';
import { TransactionTypeController } from './controller/transaction.type.controller';
import { TransactionTypeService } from './service/transaction.type.service';
import { ResponseService } from '../response/response.service';
import { AuthModule } from '../auth/auth.module'; 

@Module({
  imports: [
    AuthModule, 
  ],
  controllers: [TransactionTypeController],
  providers: [TransactionTypeService, ResponseService],
})
export class TransactionTypeModule {}

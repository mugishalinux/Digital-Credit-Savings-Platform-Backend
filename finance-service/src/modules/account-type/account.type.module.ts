import { Module } from '@nestjs/common';
import { AccountTypeController } from './controller/account.type.controller';
import { AccountTypeService } from './service/account.type.service';
import { ResponseService } from '../response/response.service';
import { AuthModule } from '../auth/auth.module'; 

@Module({
  imports: [
    AuthModule, 
  ],
  controllers: [AccountTypeController],
  providers: [AccountTypeService, ResponseService],
  exports: [AccountTypeService],
})
export class AccountTypeModule {}

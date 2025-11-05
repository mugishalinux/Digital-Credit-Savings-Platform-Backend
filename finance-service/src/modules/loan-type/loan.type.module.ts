import { HttpModule, Module } from '@nestjs/common';
import { LoanTypeController } from './controller/loan.type.controller';
import { LoanTypeService } from './service/loan.type.service';
import { ResponseService } from '../response/response.service';
import { AuthModule } from '../auth/auth.module';



@Module({
    imports: [
        HttpModule.register({
            timeout: 10000,
            maxRedirects: 5,
        }),
        AuthModule,
    ],
    controllers: [LoanTypeController],
    providers: [LoanTypeService, ResponseService],
})
export class LoanTypeModule { }
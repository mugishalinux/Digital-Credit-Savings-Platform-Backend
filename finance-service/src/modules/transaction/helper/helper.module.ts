import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HelperService } from "./helper.service";


@Module({
    imports: [],
    controllers: [],
    providers: [
        HelperService
    ],
    exports: [HelperService],
})
export class HelperModule { }

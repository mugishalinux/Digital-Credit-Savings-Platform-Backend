import { BullModule } from "@nestjs/bull";
import { forwardRef, Module, OnModuleInit } from "@nestjs/common";
import { UserController } from "./controller/user.controller";
import { UserService } from "./service/user.service";
import { AuthModule } from "../auth/auth.module";
import { HelperModule } from "../helpers/helper.module";
import { ResponseService } from "../response/response.service";
import { EventHelper } from "../helpers/events.helper";
import { JwtService } from "@nestjs/jwt";
import { FilterHelper } from "../helpers/filter.helper";

@Module({
  imports: [
    forwardRef(() => AuthModule),
    HelperModule,
    BullModule.registerQueue({
      name: process.env.QUEUE_NAME,
    }),
    FilterHelper,
  ],
  controllers: [UserController],
  providers: [UserService, ResponseService, EventHelper, JwtService, FilterHelper],
  exports: [UserService],
})
export class UserModule implements OnModuleInit {
  constructor(private readonly userService: UserService) { }
  async onModuleInit() {
    await this.userService.seedUser();
  }
}

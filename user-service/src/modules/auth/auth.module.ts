import { forwardRef, Module } from "@nestjs/common";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { UserModule } from "../users/user.module";
import { LocaleStrategy } from "./local.strategy";
import { JwtStrategy } from "./jwt.strategy";
import { DeleteExpiredTokens } from "../users/worker/job.service";


@Module({ 
  imports: [
    forwardRef(() => UserModule),
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: "6000s" },
    }),
  ],
  providers: [AuthService, LocaleStrategy, JwtStrategy, DeleteExpiredTokens],
  exports: [AuthService, JwtStrategy],
})
export class AuthModule {}

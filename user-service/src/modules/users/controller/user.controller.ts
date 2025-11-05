import { UserService } from "../service/user.service";
import {
  BadRequestException,
  Body,
  ClassSerializerInterceptor,
  ConsoleLogger,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  Put,
  Req,
  Request,
  UnauthorizedException,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { RegisterDto } from "../dto/register.dto";
import { AuthGuard } from "@nestjs/passport";
import { User } from "../entity/user.entity";
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from "@nestjs/swagger";
import { LoginOtpDto } from "../dto/login-otp.dto";
import { PasswordResetOtpDto } from "../dto/password-reset-otp.dto";
import { Roles } from "../model/role.model";
import { LoginDto } from "../dto/login.dto";
import { PasswordChangeConfirmOptDto } from "../dto/password-reset-confirm-opt.dto";
import { AuthService } from "src/modules/auth/auth.service";
import { RedisHelper } from "src/modules/helpers/redis-helper";
import { EventHelper } from "src/modules/helpers/events.helper";
import { CustomAuthGuard } from "src/modules/auth/custom.guard";
import { RolesGuard } from "src/modules/auth/roles.guard";
import { HasRoles } from "src/modules/auth/has-roles.decorator";
import { JwtService } from "@nestjs/jwt";
import { Blacklist } from "../blacklist.entity";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const otpGenerator = require("otp-generator");
import { RoleEnum } from "../enums/role.enum";
import { UpdateUserDto } from "../dto/update.user.dto";

@ApiTags("user module end-points")
@Controller({ version: "1", path: "/users" })
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
    private readonly redisHelper: RedisHelper,
    private readonly eventHelper: EventHelper,
    private readonly jwtService: JwtService
  ) { }

  @Post("/register")
  @UseInterceptors(ClassSerializerInterceptor)
  async register(@Body() registerDto: RegisterDto) {
    return this.userService.registerUser(registerDto);
  }
  @Put("/:userId")
  @UseInterceptors(ClassSerializerInterceptor)
  @UseGuards()
  async updateUserInfo(@Param("userId") userId: string, @Body() updateUserDto: UpdateUserDto,   @Req() req,) {
    return this.userService.updateUserDetails(req, userId, updateUserDto);
  }

  @Post("/request-login-otp")
  async login(@Body() loginDto: LoginDto) {
    return this.userService.login(loginDto);
  }

  @Post("/confirm-login-otp")
  async confirmOTP(@Body() loginOtpDto: LoginOtpDto) {
    const user = await this.userService.validateOtpMessage(loginOtpDto);
    return this.authService.login(user);
  }

  @Post("/forget-password-request-otp/:username")
  async passwordResetOtpRequest(@Param("username") username: string) {
    return this.userService.forgetPasswordRequestOtp(username);
  }
  @Post("/confirm-password-reset-otp")
  async changePasswordByValidateOtp(
    @Body() passwordResetConfirmOptDto: PasswordChangeConfirmOptDto,
  ) {
    return this.userService.changePasswordByValidateOtp(
      passwordResetConfirmOptDto,
    );
  }
  @ApiBearerAuth()
  @UseGuards(CustomAuthGuard, RolesGuard)
  @Post("/password-reset-request-otp/")
  async passwordChangeRequestOtp(@Request() req) {
    const token = req.headers.authorization.split(" ")[1];
    const user = req.user;
    return this.userService.forgetPasswordRequestOtp(user.username);
  }
  @ApiBearerAuth()

  @UseGuards(CustomAuthGuard, RolesGuard)
  @Post("/verify-password-reset-otp")
  async passwordResetOtpConfirm(
    @Request() req,
    @Body() passwordResetConfirmOptDto: PasswordChangeConfirmOptDto,
  ) {
    return this.userService.resettingPassword(req, passwordResetConfirmOptDto);
  }
  @ApiBearerAuth()
  @UseGuards(CustomAuthGuard, RolesGuard)
  @HasRoles(RoleEnum.ADMIN, RoleEnum.CUSTOMER)
  @Get("/user-details/:userId")
  async getUserInformation(@Param("userId") userId: string) {
    return this.userService.getUserDetails(userId);
  }

  @ApiBearerAuth()
  @Post("/logout")
  logout(@Request() req) {
    return this.authService.logout(req.headers["authorization"].split(" ")[1]);
  }


  @Post('/validate')
  async validateToken(@Req() req, @Body() body: { roles?: string[] }) {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer '))
      throw new UnauthorizedException('Missing or invalid Authorization header');

    const token = authHeader.slice(7);

    return this.authService.validateToken(token, body.roles);
  }

}

import { ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { JwtService } from "@nestjs/jwt";
import * as dotenv from "dotenv";
import { Not } from "typeorm";
import { UserService } from "../users/service/user.service";
import { User } from "../users/entity/user.entity";
import { Blacklist } from "../users/blacklist.entity";
// import { UserService } from "src/users/service/user.service";
// import { User } from "src/users/entity/user.entity";
// import { Blacklist } from "src/users/blacklist.entity";
dotenv.config();

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private jwtService: JwtService,
  ) { }

  async validateOtp(otp: string) {
    return await User.findOne({ where: { id: Not("0") } });
    // return null;
  }

  async validateUser(username: string, password: string) {
    const user = await this.userService.findUserByUsername(username);
    if (!user) return null;
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return null;
    return user;
  }
  async login(user: User) {
    const payload = {
      username: user.username,
      names: user.names,
      sub: user.id,
      role: user.role
    };

    return {
      userId: user.id,
      names: user.names,
      access_token: this.jwtService.sign(payload),
      role:user.role,
    };
  }
  async logout(token: string) {
    const isTokenExist = await Blacklist.findOne({ where: { token } });
    if (!isTokenExist) {
      const blacklist = new Blacklist();
      blacklist.token = token;
      blacklist.created_at = new Date();
      try {
        await blacklist.save();
      } catch (err) {
        console.log(err);
      }
    }
  }
  async validateToken(token: string, requiredRoles?: string[]) {
    try {
      const decoded = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET,
      });

      const blacklistEntry = await Blacklist.findOne({ where: { token } });
      if (blacklistEntry) {
        throw new UnauthorizedException('Token is blacklisted');
      }

      const roles = requiredRoles || [];
      if (roles.length) {
        if (!decoded.role) {
          throw new ForbiddenException('Token does not contain role information');
        }
        if (!roles.includes(decoded.role)) {
          throw new ForbiddenException('Forbidden: insufficient permissions');
        }
      }

      return {
        ok: true,
        user: decoded,
      };
    } catch (err) {
      if (err instanceof UnauthorizedException || err instanceof ForbiddenException) {
        throw err;
      }
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token has expired. Please login again.');
      }

      throw new UnauthorizedException('Invalid token');
    }
  }
}

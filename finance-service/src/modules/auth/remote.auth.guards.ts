import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, Role } from './roles.decorator';

@Injectable()
export class RemoteAuthGuard implements CanActivate {
  constructor(
    private readonly http: HttpService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const authHeader = req.headers['authorization'] as string | undefined;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : undefined;

    if (!token) throw new UnauthorizedException('Missing Bearer token');

    const requiredRoles =
      this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
        ctx.getHandler(),
        ctx.getClass(),
      ]) || [];

    const AUTH_BASE_URL = process.env.AUTH_SERVICE_URL;

    try {
      const res = await this.http.axiosRef.post(
        `${AUTH_BASE_URL}/api/v1/users/validate`,
        { roles: requiredRoles },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (!res?.data?.ok)
        throw new ForbiddenException('Insufficient permissions');

      req.user = res.data.user;
      return true;
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401) throw new UnauthorizedException('Invalid token');
      if (status === 403) throw new ForbiddenException('Forbidden');
      throw new UnauthorizedException('Auth service unavailable or rejected');
    }
  }
}

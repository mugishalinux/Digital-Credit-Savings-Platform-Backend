import { SetMetadata, applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RemoteAuthGuard } from './remote.auth.guards';
import { RoleEnum } from '../account-type/enums/roles.enum'

export const ROLES_KEY = 'roles';
export type Role = RoleEnum | string;

export const HasRoles = (...roles: Role[]) =>
  SetMetadata(
    ROLES_KEY,
    roles.map((r) => r.toString().toLowerCase())
  );

export const AuthGuarded = (...roles: Role[]) =>
  applyDecorators(
    HasRoles(...roles),
    UseGuards(RemoteAuthGuard),
    ApiBearerAuth(),
  );

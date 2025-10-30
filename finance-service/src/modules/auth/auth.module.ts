import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { RemoteAuthGuard } from './remote.auth.guards';
import { Reflector } from '@nestjs/core';

@Module({
  imports: [
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
  ],
  providers: [RemoteAuthGuard, Reflector],
  exports: [
    RemoteAuthGuard,
    HttpModule,
  ],
})
export class AuthModule { }

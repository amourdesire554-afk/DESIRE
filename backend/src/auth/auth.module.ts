import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { AuthController } from './auth.controller.js';
import { SupabaseAuthGuard } from './supabase-auth.guard.js';
import { UtilisateursModule } from '../utilisateurs/utilisateurs.module.js';

@Module({
  imports: [UtilisateursModule],
  controllers: [AuthController],
  providers: [{ provide: APP_GUARD, useClass: SupabaseAuthGuard }],
})
export class AuthModule {}

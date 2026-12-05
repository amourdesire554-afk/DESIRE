import { Controller, Get } from '@nestjs/common';

import { CurrentAuthUser } from './current-auth-user.decorator.js';
import type { AuthenticatedUser } from './authenticated-user.js';
import { UtilisateursService } from '../utilisateurs/utilisateurs.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly utilisateursService: UtilisateursService) {}

  @Get('me')
  async getCurrentUser(@CurrentAuthUser() user: AuthenticatedUser) {
    const profile = await this.utilisateursService.syncFromAuth(user);

    return {
      id: user.id,
      email: user.email,
      fullName: profile.nomComplet,
    };
  }
}

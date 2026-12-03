import { Controller, Get } from '@nestjs/common';

import { CurrentAuthUser } from './current-auth-user.decorator.js';
import type { AuthenticatedUser } from './authenticated-user.js';

@Controller('auth')
export class AuthController {
  @Get('me')
  getCurrentUser(@CurrentAuthUser() user: AuthenticatedUser) {
    const fullName = user.userMetadata.full_name;

    return {
      id: user.id,
      email: user.email,
      fullName: typeof fullName === 'string' ? fullName : null,
    };
  }
}

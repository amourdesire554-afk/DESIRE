import { Body, Controller, Get, Post } from '@nestjs/common';

import { CurrentAuthUser } from '../auth/current-auth-user.decorator.js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import { OrganisationsService } from './organisations.service.js';

@Controller('organisations')
export class OrganisationsController {
  constructor(private readonly organisationsService: OrganisationsService) {}

  @Get()
  list(@CurrentAuthUser() user: AuthenticatedUser) {
    return this.organisationsService.listForUser(user.id);
  }

  @Post()
  create(
    @CurrentAuthUser() user: AuthenticatedUser,
    @Body() body: Record<string, unknown>,
  ) {
    return this.organisationsService.createForUser(user, body);
  }
}

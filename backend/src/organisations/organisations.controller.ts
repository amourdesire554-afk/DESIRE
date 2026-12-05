import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';

import { CurrentAuthUser } from '../auth/current-auth-user.decorator.js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import { OrganisationsService } from './organisations.service.js';
import { OrganisationMembershipGuard } from './organisation-membership.guard.js';
import { RequireOrganisationRoles } from './organisation-roles.decorator.js';
import type { OrganisationRole } from './entities/organisation-membre.entity.js';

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

  @Get(':organisationId/membres')
  @UseGuards(OrganisationMembershipGuard)
  @RequireOrganisationRoles('owner', 'admin')
  listMembers(@Param('organisationId') organisationId: string) {
    return this.organisationsService.listMembers(organisationId);
  }

  @Post(':organisationId/membres')
  @UseGuards(OrganisationMembershipGuard)
  @RequireOrganisationRoles('owner', 'admin')
  addMember(
    @Param('organisationId') organisationId: string,
    @CurrentAuthUser() user: AuthenticatedUser,
    @Body() body: { email?: unknown; role?: unknown },
  ) {
    return this.organisationsService.addMember(organisationId, user, body);
  }

  @Patch(':organisationId/membres/:memberId/role')
  @UseGuards(OrganisationMembershipGuard)
  @RequireOrganisationRoles('owner', 'admin')
  updateMemberRole(
    @Param('organisationId') organisationId: string,
    @Param('memberId') memberId: string,
    @CurrentAuthUser() user: AuthenticatedUser,
    @Body() body: { role?: unknown },
  ) {
    return this.organisationsService.updateMemberRole(organisationId, memberId, user, body.role);
  }
}

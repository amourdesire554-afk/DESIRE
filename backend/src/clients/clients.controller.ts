import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';

import { OrganisationMembershipGuard } from '../organisations/organisation-membership.guard.js';
import { RequireOrganisationRoles } from '../organisations/organisation-roles.decorator.js';
import { ClientsService } from './clients.service.js';

@Controller('organisations/:organisationId/clients')
@UseGuards(OrganisationMembershipGuard)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  list(
    @Param('organisationId') organisationId: string,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.clientsService.list(organisationId, { search, status, limit, offset });
  }

  @Post()
  @RequireOrganisationRoles('owner', 'admin', 'manager', 'staff')
  create(
    @Param('organisationId') organisationId: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.clientsService.create(organisationId, body);
  }

  @Post('import')
  @RequireOrganisationRoles('owner', 'admin', 'manager', 'staff')
  importMany(
    @Param('organisationId') organisationId: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.clientsService.importMany(organisationId, body);
  }

  @Patch(':clientId')
  @RequireOrganisationRoles('owner', 'admin', 'manager', 'staff')
  update(
    @Param('organisationId') organisationId: string,
    @Param('clientId') clientId: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.clientsService.update(organisationId, clientId, body);
  }
}

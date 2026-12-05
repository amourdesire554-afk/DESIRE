import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrganisationMembershipGuard } from '../organisations/organisation-membership.guard.js';
import { OrganisationMembreEntity } from '../organisations/entities/organisation-membre.entity.js';
import { ClientEntity } from './entities/client.entity.js';
import { ClientsController } from './clients.controller.js';
import { ClientsService } from './clients.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ClientEntity, OrganisationMembreEntity])],
  controllers: [ClientsController],
  providers: [ClientsService, OrganisationMembershipGuard],
})
export class ClientsModule {}

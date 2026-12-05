import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrganisationEntity } from './entities/organisation.entity.js';
import { OrganisationMembreEntity } from './entities/organisation-membre.entity.js';
import { UtilisateurEntity } from '../utilisateurs/entities/utilisateur.entity.js';
import { OrganisationsController } from './organisations.controller.js';
import { OrganisationsService } from './organisations.service.js';
import { OrganisationMembershipGuard } from './organisation-membership.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrganisationEntity,
      OrganisationMembreEntity,
      UtilisateurEntity,
    ]),
  ],
  controllers: [OrganisationsController],
  providers: [OrganisationsService, OrganisationMembershipGuard],
  exports: [TypeOrmModule],
})
export class OrganisationsModule {}

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Reflector } from '@nestjs/core';
import { Repository } from 'typeorm';

import type { AuthenticatedRequest } from '../auth/authenticated-user.js';
import { ORGANISATION_ROLES_KEY } from './organisation-roles.decorator.js';
import { OrganisationMembreEntity, OrganisationRole } from './entities/organisation-membre.entity.js';

@Injectable()
export class OrganisationMembershipGuard implements CanActivate {
  constructor(
    @InjectRepository(OrganisationMembreEntity)
    private readonly membres: Repository<OrganisationMembreEntity>,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.authUser;
    const rawOrganisationId = request.params.organisationId;
    const organisationId = Array.isArray(rawOrganisationId)
      ? rawOrganisationId[0]
      : rawOrganisationId;

    if (!user) throw new UnauthorizedException();
    if (!organisationId) {
      throw new ForbiddenException('Aucune organisation n’a été précisée.');
    }

    const membership = await this.membres.findOne({
      where: {
        utilisateur: { id: user.id },
        organisation: { id: organisationId },
      },
      relations: { utilisateur: true, organisation: true },
    });

    if (!membership) {
      throw new ForbiddenException('Tu n’as pas accès à cette organisation.');
    }

    const requiredRoles = this.reflector.getAllAndOverride<OrganisationRole[]>(
      ORGANISATION_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (requiredRoles?.length && !requiredRoles.includes(membership.role)) {
      throw new ForbiddenException('Ton rôle ne permet pas cette action.');
    }

    request.organisationMembership = membership;
    return true;
  }
}

import { SetMetadata } from '@nestjs/common';

import type { OrganisationRole } from './entities/organisation-membre.entity.js';

export const ORGANISATION_ROLES_KEY = 'organisationRoles';

export const RequireOrganisationRoles = (...roles: OrganisationRole[]) =>
  SetMetadata(ORGANISATION_ROLES_KEY, roles);

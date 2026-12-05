import type { Request } from 'express';
import type { OrganisationMembreEntity } from '../organisations/entities/organisation-membre.entity.js';

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  userMetadata: Record<string, unknown>;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthenticatedUser;
  organisationMembership?: OrganisationMembreEntity;
}

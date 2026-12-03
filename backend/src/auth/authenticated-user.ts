import type { Request } from 'express';

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  userMetadata: Record<string, unknown>;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthenticatedUser;
}

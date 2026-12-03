import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';

import type { AuthenticatedRequest, AuthenticatedUser } from './authenticated-user.js';
import { IS_PUBLIC_KEY } from './public.decorator.js';

interface SupabaseAuthUserResponse {
  id?: unknown;
  email?: unknown;
  user_metadata?: unknown;
}

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!token) {
      throw new UnauthorizedException('Un jeton Supabase valide est requis.');
    }

    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const publishableKey = this.configService.get<string>(
      'SUPABASE_PUBLISHABLE_KEY',
    );

    if (!supabaseUrl || !publishableKey) {
      throw new ServiceUnavailableException(
        'La configuration Supabase Auth est incomplète.',
      );
    }

    let response: Response;

    try {
      response = await fetch(
        `${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`,
        {
          headers: {
            apikey: publishableKey,
            authorization: `Bearer ${token}`,
          },
          signal: AbortSignal.timeout(5000),
        },
      );
    } catch {
      throw new ServiceUnavailableException(
        'Le service Supabase Auth est temporairement indisponible.',
      );
    }

    if (response.status === 401 || response.status === 403) {
      throw new UnauthorizedException('Le jeton Supabase est invalide ou expiré.');
    }

    if (!response.ok) {
      throw new ServiceUnavailableException(
        'Supabase Auth n’a pas pu vérifier le jeton.',
      );
    }

    const authUser = (await response.json()) as SupabaseAuthUserResponse;

    if (typeof authUser.id !== 'string') {
      throw new UnauthorizedException('Supabase Auth a renvoyé un utilisateur invalide.');
    }

    const userMetadata =
      typeof authUser.user_metadata === 'object' &&
      authUser.user_metadata !== null &&
      !Array.isArray(authUser.user_metadata)
        ? (authUser.user_metadata as Record<string, unknown>)
        : {};

    const user: AuthenticatedUser = {
      id: authUser.id,
      email: typeof authUser.email === 'string' ? authUser.email : null,
      userMetadata,
    };

    request.authUser = user;
    return true;
  }
}

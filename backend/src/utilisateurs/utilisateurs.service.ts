import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import { UtilisateurEntity } from './entities/utilisateur.entity.js';

@Injectable()
export class UtilisateursService {
  constructor(
    @InjectRepository(UtilisateurEntity)
    private readonly utilisateurs: Repository<UtilisateurEntity>,
  ) {}

  async syncFromAuth(user: AuthenticatedUser): Promise<UtilisateurEntity> {
    const profile = await this.utilisateurs.findOneBy({ id: user.id });
    const metadataName = user.userMetadata.full_name ?? user.userMetadata.name;
    const nomComplet = typeof metadataName === 'string' ? metadataName : null;

    if (!profile) {
      return this.utilisateurs.save(
        this.utilisateurs.create({
          id: user.id,
          email: user.email,
          nomComplet,
        }),
      );
    }

    profile.email = user.email;
    if (nomComplet) profile.nomComplet = nomComplet;
    return this.utilisateurs.save(profile);
  }
}

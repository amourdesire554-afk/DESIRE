import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';

import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import { UtilisateurEntity } from '../utilisateurs/entities/utilisateur.entity.js';
import { OrganisationMembreEntity } from './entities/organisation-membre.entity.js';
import { OrganisationEntity } from './entities/organisation.entity.js';

@Injectable()
export class OrganisationsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(OrganisationMembreEntity)
    private readonly membreRepository: Repository<OrganisationMembreEntity>,
  ) {}

  async listForUser(userId: string) {
    const memberships = await this.membreRepository.find({
      where: { utilisateur: { id: userId } },
      relations: { organisation: true },
      order: { createdAt: 'ASC' },
    });

    return memberships.map(({ organisation, role }) => ({
      id: organisation.id,
      nom: organisation.nom,
      slug: organisation.slug,
      role,
    }));
  }

  async createForUser(user: AuthenticatedUser, input: Record<string, unknown>) {
    const nom = typeof input.nom === 'string' ? input.nom.trim() : '';

    if (!nom || nom.length > 150) {
      throw new BadRequestException(
        'Le nom de l’organisation doit contenir entre 1 et 150 caractères.',
      );
    }

    const slugInput = typeof input.slug === 'string' ? input.slug : nom;
    const slug = this.toSlug(slugInput);

    if (!slug || slug.length > 100) {
      throw new BadRequestException(
        'Le slug doit contenir entre 1 et 100 caractères simples.',
      );
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        const utilisateurs = manager.getRepository(UtilisateurEntity);
        let utilisateur = await utilisateurs.findOneBy({ id: user.id });

        if (!utilisateur) {
          const metadataName = user.userMetadata.full_name ?? user.userMetadata.name;
          utilisateur = utilisateurs.create({
            id: user.id,
            email: user.email,
            nomComplet: typeof metadataName === 'string' ? metadataName : null,
          });
          utilisateur = await utilisateurs.save(utilisateur);
        }

        const organisations = manager.getRepository(OrganisationEntity);
        const existing = await organisations.findOneBy({ slug });

        if (existing) {
          throw new ConflictException('Ce slug d’organisation est déjà utilisé.');
        }

        const organisation = await organisations.save(
          organisations.create({ nom, slug }),
        );

        const membres = manager.getRepository(OrganisationMembreEntity);
        const membership = await membres.save(
          membres.create({
            utilisateur,
            organisation,
            role: 'owner',
          }),
        );

        return {
          id: organisation.id,
          nom: organisation.nom,
          slug: organisation.slug,
          role: membership.role,
        };
      });
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const driverError = error.driverError as { code?: string };

        if (driverError.code === '23505') {
          throw new ConflictException('Ce slug d’organisation est déjà utilisé.');
        }
      }

      throw error;
    }
  }

  private toSlug(value: string): string {
    return value
      .normalize('NFKD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}

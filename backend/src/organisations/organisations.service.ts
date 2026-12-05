import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';

import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import { UtilisateurEntity } from '../utilisateurs/entities/utilisateur.entity.js';
import { ORGANISATION_ROLES, OrganisationMembreEntity, type OrganisationRole } from './entities/organisation-membre.entity.js';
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

  async listMembers(organisationId: string) {
    const members = await this.membreRepository.find({
      where: { organisation: { id: organisationId } },
      relations: { utilisateur: true },
      order: { createdAt: 'ASC' },
    });

    return members.map((member) => ({
      id: member.id,
      email: member.utilisateur.email,
      nomComplet: member.utilisateur.nomComplet,
      role: member.role,
      createdAt: member.createdAt,
    }));
  }

  async addMember(
    organisationId: string,
    actor: AuthenticatedUser,
    input: { email?: unknown; role?: unknown },
  ) {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const role = input.role;
    if (!email || !email.includes('@') || !ORGANISATION_ROLES.includes(role as OrganisationRole)) {
      throw new BadRequestException('Indique une adresse courriel valide et un rôle autorisé.');
    }

    const actorMembership = await this.membreRepository.findOne({
      where: { utilisateur: { id: actor.id }, organisation: { id: organisationId } },
    });
    if (!actorMembership) throw new ForbiddenException();
    if ((role === 'owner' || role === 'admin') && actorMembership.role !== 'owner') {
      throw new ForbiddenException('Seul un propriétaire peut attribuer les rôles propriétaire ou administrateur.');
    }

    const user = await this.dataSource.getRepository(UtilisateurEntity).findOneBy({ email });
    if (!user) {
      throw new NotFoundException('Cette personne doit d’abord se connecter une fois à DESIRE CHOP avant d’être ajoutée.');
    }
    const existing = await this.membreRepository.findOne({
      where: { utilisateur: { id: user.id }, organisation: { id: organisationId } },
    });
    if (existing) throw new ConflictException('Cette personne est déjà membre de l’organisation.');

    const membership = await this.membreRepository.save(
      this.membreRepository.create({ utilisateur: user, organisation: { id: organisationId } as OrganisationEntity, role: role as OrganisationRole }),
    );
    return { id: membership.id, email: user.email, nomComplet: user.nomComplet, role: membership.role, createdAt: membership.createdAt };
  }

  async updateMemberRole(
    organisationId: string,
    memberId: string,
    actor: AuthenticatedUser,
    nextRole: unknown,
  ) {
    if (!ORGANISATION_ROLES.includes(nextRole as OrganisationRole)) {
      throw new BadRequestException('Le rôle demandé n’est pas autorisé.');
    }
    const actorMembership = await this.membreRepository.findOne({
      where: { utilisateur: { id: actor.id }, organisation: { id: organisationId } },
    });
    if (!actorMembership) throw new ForbiddenException();
    if ((nextRole === 'owner' || nextRole === 'admin') && actorMembership.role !== 'owner') {
      throw new ForbiddenException('Seul un propriétaire peut attribuer les rôles propriétaire ou administrateur.');
    }
    const target = await this.membreRepository.findOne({
      where: { id: memberId, organisation: { id: organisationId } },
    });
    if (!target) throw new NotFoundException('Membre introuvable dans cette organisation.');
    if (target.role === 'owner' && nextRole !== 'owner') {
      const owners = await this.membreRepository.count({
        where: { organisation: { id: organisationId }, role: 'owner' },
      });
      if (owners <= 1) throw new ConflictException('L’organisation doit conserver au moins un propriétaire.');
      if (actorMembership.role !== 'owner') throw new ForbiddenException('Seul un propriétaire peut modifier un autre propriétaire.');
    }
    target.role = nextRole as OrganisationRole;
    const saved = await this.membreRepository.save(target);
    return { id: saved.id, role: saved.role };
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

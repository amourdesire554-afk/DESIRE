import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { OrganisationEntity } from './organisation.entity.js';
import { UtilisateurEntity } from '../../utilisateurs/entities/utilisateur.entity.js';

export const ORGANISATION_ROLES = [
  'owner',
  'admin',
  'manager',
  'staff',
  'viewer',
] as const;

export type OrganisationRole = (typeof ORGANISATION_ROLES)[number];

@Entity('organisation_membres')
@Index('UQ_organisation_membres_user_org', ['utilisateur', 'organisation'], {
  unique: true,
})
@Check(
  'CHK_organisation_membres_role',
  `"role" IN ('owner', 'admin', 'manager', 'staff', 'viewer')`,
)
export class OrganisationMembreEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UtilisateurEntity, (utilisateur) => utilisateur.organisations, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'utilisateur_id' })
  utilisateur: Relation<UtilisateurEntity>;

  @ManyToOne(() => OrganisationEntity, (organisation) => organisation.membres, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'organisation_id' })
  organisation: Relation<OrganisationEntity>;

  @Column({ type: 'varchar', length: 20 })
  role: OrganisationRole;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

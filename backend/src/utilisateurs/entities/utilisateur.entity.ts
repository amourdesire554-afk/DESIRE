import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { OrganisationMembreEntity } from '../../organisations/entities/organisation-membre.entity.js';

@Entity('utilisateurs')
export class UtilisateurEntity {
  // This UUID is issued by Supabase Auth; this table never stores passwords.
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'varchar', length: 320, nullable: true, unique: true })
  email: string | null;

  @Column({ name: 'nom_complet', type: 'varchar', length: 150, nullable: true })
  nomComplet: string | null;

  @OneToMany(() => OrganisationMembreEntity, (membre) => membre.utilisateur)
  organisations: Relation<OrganisationMembreEntity[]>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { EntrepriseEntity } from '../../entreprises/entities/entreprise.entity.js';
import { OrganisationMembreEntity } from './organisation-membre.entity.js';

@Entity('organisations')
export class OrganisationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 150 })
  nom: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @OneToMany(() => EntrepriseEntity, (entreprise) => entreprise.organisation)
  entreprises: Relation<EntrepriseEntity[]>;

  @OneToMany(() => OrganisationMembreEntity, (membre) => membre.organisation)
  membres: Relation<OrganisationMembreEntity[]>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

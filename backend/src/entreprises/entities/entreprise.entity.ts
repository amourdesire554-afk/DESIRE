import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { EtablissementEntity } from '../../etablissements/entities/etablissement.entity.js';
import { OrganisationEntity } from '../../organisations/entities/organisation.entity.js';

@Entity('entreprises')
export class EntrepriseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(
    () => OrganisationEntity,
    (organisation) => organisation.entreprises,
    { nullable: false, onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'organisation_id' })
  organisation: Relation<OrganisationEntity>;

  @Column({ name: 'raison_sociale', type: 'varchar', length: 180 })
  raisonSociale: string;

  @Column({ name: 'nom_commercial', type: 'varchar', length: 180, nullable: true })
  nomCommercial: string | null;

  @OneToMany(() => EtablissementEntity, (etablissement) => etablissement.entreprise)
  etablissements: Relation<EtablissementEntity[]>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

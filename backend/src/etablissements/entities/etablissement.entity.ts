import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { EntrepriseEntity } from '../../entreprises/entities/entreprise.entity.js';

@Entity('etablissements')
@Index('UQ_etablissements_entreprise_code', ['entreprise', 'code'], {
  unique: true,
})
export class EtablissementEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(
    () => EntrepriseEntity,
    (entreprise) => entreprise.etablissements,
    { nullable: false, onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'entreprise_id' })
  entreprise: Relation<EntrepriseEntity>;

  @Column({ type: 'varchar', length: 150 })
  nom: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  code: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  adresse: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  ville: string | null;

  @Column({ name: 'est_principal', type: 'boolean', default: false })
  estPrincipal: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

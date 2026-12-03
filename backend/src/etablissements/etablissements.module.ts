import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EtablissementEntity } from './entities/etablissement.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([EtablissementEntity])],
  exports: [TypeOrmModule],
})
export class EtablissementsModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EntrepriseEntity } from './entities/entreprise.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([EntrepriseEntity])],
  exports: [TypeOrmModule],
})
export class EntreprisesModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrganisationEntity } from './entities/organisation.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([OrganisationEntity])],
  exports: [TypeOrmModule],
})
export class OrganisationsModule {}

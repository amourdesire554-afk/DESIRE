import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UtilisateurEntity } from './entities/utilisateur.entity.js';
import { UtilisateursService } from './utilisateurs.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([UtilisateurEntity])],
  providers: [UtilisateursService],
  exports: [UtilisateursService, TypeOrmModule],
})
export class UtilisateursModule {}

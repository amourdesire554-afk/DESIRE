import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialTenantStructure1796296668663 implements MigrationInterface {
    name = 'InitialTenantStructure1796296668663'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "etablissements" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nom" character varying(150) NOT NULL, "code" character varying(40), "adresse" character varying(255), "ville" character varying(100), "est_principal" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "entreprise_id" uuid NOT NULL, CONSTRAINT "PK_7451c2494e724b35040748d0a65" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_etablissements_entreprise_code" ON "etablissements"  ("entreprise_id", "code") `);
        await queryRunner.query(`CREATE TABLE "organisations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nom" character varying(150) NOT NULL, "slug" character varying(100) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_db67ac918db3917134d0c9edbb3" UNIQUE ("slug"), CONSTRAINT "PK_7bf54cba378d5b2f1d4c10ef4df" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "entreprises" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "raison_sociale" character varying(180) NOT NULL, "nom_commercial" character varying(180), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "organisation_id" uuid NOT NULL, CONSTRAINT "PK_e22358220a9a964ed3a142f2539" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "etablissements" ADD CONSTRAINT "FK_d58ef1b7fc4eacbde20e9df6830" FOREIGN KEY ("entreprise_id") REFERENCES "entreprises"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "entreprises" ADD CONSTRAINT "FK_d179a92e77ee82cf1c6ae98f020" FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "entreprises" DROP CONSTRAINT "FK_d179a92e77ee82cf1c6ae98f020"`);
        await queryRunner.query(`ALTER TABLE "etablissements" DROP CONSTRAINT "FK_d58ef1b7fc4eacbde20e9df6830"`);
        await queryRunner.query(`DROP TABLE "entreprises"`);
        await queryRunner.query(`DROP TABLE "organisations"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_etablissements_entreprise_code"`);
        await queryRunner.query(`DROP TABLE "etablissements"`);
    }

}

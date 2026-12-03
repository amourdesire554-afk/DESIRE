import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUsersAndOrganisationRoles1796298780370 implements MigrationInterface {
    name = 'AddUsersAndOrganisationRoles1796298780370'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "utilisateurs" ("id" uuid NOT NULL, "email" character varying(320), "nom_complet" character varying(150), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_6b14325a486fe68d16aa889e4dc" UNIQUE ("email"), CONSTRAINT "PK_d3c39b551c51a0bdc76e07b9197" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "organisation_membres" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "role" character varying(20) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "utilisateur_id" uuid NOT NULL, "organisation_id" uuid NOT NULL, CONSTRAINT "CHK_organisation_membres_role" CHECK ("role" IN ('owner', 'admin', 'manager', 'staff', 'viewer')), CONSTRAINT "PK_03665b663f57988b1c4ef997a4c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_organisation_membres_user_org" ON "organisation_membres"  ("utilisateur_id", "organisation_id") `);
        await queryRunner.query(`ALTER TABLE "organisation_membres" ADD CONSTRAINT "FK_33388a73cef773a140efec75b9f" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "organisation_membres" ADD CONSTRAINT "FK_ad31fcd42776af5598c4ba8bb39" FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "organisation_membres" DROP CONSTRAINT "FK_ad31fcd42776af5598c4ba8bb39"`);
        await queryRunner.query(`ALTER TABLE "organisation_membres" DROP CONSTRAINT "FK_33388a73cef773a140efec75b9f"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_organisation_membres_user_org"`);
        await queryRunner.query(`DROP TABLE "organisation_membres"`);
        await queryRunner.query(`DROP TABLE "utilisateurs"`);
    }

}

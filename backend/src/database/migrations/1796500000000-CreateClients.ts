import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateClients1796500000000 implements MigrationInterface {
  name = 'CreateClients1796500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "clients" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "organisation_id" uuid NOT NULL,
        "type" character varying(20) NOT NULL DEFAULT 'business',
        "name" character varying(180) NOT NULL,
        "email" character varying(320),
        "phone" character varying(40),
        "tax_identifier" character varying(80),
        "address" character varying(255),
        "city" character varying(100),
        "country_code" character varying(2),
        "notes" text,
        "status" character varying(20) NOT NULL DEFAULT 'active',
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_clients_id" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_clients_type" CHECK ("type" IN ('individual', 'business')),
        CONSTRAINT "CHK_clients_status" CHECK ("status" IN ('active', 'archived')),
        CONSTRAINT "FK_clients_organisation" FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_clients_org_name" ON "clients" ("organisation_id", "name")`);
    await queryRunner.query(`CREATE INDEX "IDX_clients_org_email" ON "clients" ("organisation_id", "email")`);
    await queryRunner.query(`CREATE INDEX "IDX_clients_org_status" ON "clients" ("organisation_id", "status")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_clients_org_status"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_clients_org_email"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_clients_org_name"`);
    await queryRunner.query(`DROP TABLE "clients"`);
  }
}

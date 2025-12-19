import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class AddAppTokenIndexes1766300000000 implements MigrationInterface {
  name = 'AddAppTokenIndexes1766300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "IDX_appToken_userId" ON "core"."appToken" ("userId")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_appToken_type" ON "core"."appToken" ("type")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_appToken_userId_type_revokedAt" ON "core"."appToken" ("userId", "type", "revokedAt")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "core"."IDX_appToken_userId_type_revokedAt"`,
    );
    await queryRunner.query(`DROP INDEX "core"."IDX_appToken_type"`);
    await queryRunner.query(`DROP INDEX "core"."IDX_appToken_userId"`);
  }
}

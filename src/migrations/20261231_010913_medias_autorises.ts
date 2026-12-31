import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "video_webm_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN "version_video_webm_id" integer;
  ALTER TABLE "media" ADD COLUMN "autorise" boolean DEFAULT false;
  ALTER TABLE "media" ADD COLUMN "evenement" varchar;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_video_webm_id_media_id_fk" FOREIGN KEY ("video_webm_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_video_webm_id_media_id_fk" FOREIGN KEY ("version_video_webm_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_video_webm_idx" ON "pages" USING btree ("video_webm_id");
  CREATE INDEX "_pages_v_version_version_video_webm_idx" ON "_pages_v" USING btree ("version_video_webm_id");
  CREATE INDEX "media_autorise_idx" ON "media" USING btree ("autorise");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP CONSTRAINT "pages_video_webm_id_media_id_fk";
  
  ALTER TABLE "_pages_v" DROP CONSTRAINT "_pages_v_version_video_webm_id_media_id_fk";
  
  DROP INDEX "pages_video_webm_idx";
  DROP INDEX "_pages_v_version_version_video_webm_idx";
  DROP INDEX "media_autorise_idx";
  ALTER TABLE "pages" DROP COLUMN "video_webm_id";
  ALTER TABLE "_pages_v" DROP COLUMN "version_video_webm_id";
  ALTER TABLE "media" DROP COLUMN "autorise";
  ALTER TABLE "media" DROP COLUMN "evenement";`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "gift_calendar" ALTER COLUMN "lead_days" SET DEFAULT 7;
  ALTER TABLE "gift_calendar" ALTER COLUMN "show_days_after" SET DEFAULT 1;
  ALTER TABLE "gift_calendar" ALTER COLUMN "claim_days_after" SET DEFAULT 90;
  ALTER TABLE "gift_editions" ADD COLUMN "event_date" timestamp(3) with time zone;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "gift_calendar" ALTER COLUMN "lead_days" SET DEFAULT 14;
  ALTER TABLE "gift_calendar" ALTER COLUMN "show_days_after" SET DEFAULT 7;
  ALTER TABLE "gift_calendar" ALTER COLUMN "claim_days_after" SET DEFAULT 45;
  ALTER TABLE "gift_editions" DROP COLUMN "event_date";`)
}

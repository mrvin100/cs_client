import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_gift_editions_allocation_plan" AS ENUM('starter', 'popular');
  CREATE TYPE "public"."enum_gift_editions_allocation_schedule" AS ENUM('full_time', 'part_time');
  CREATE TYPE "public"."enum_gift_editions_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_gift_editions_visibility" AS ENUM('public', 'private');
  CREATE TYPE "public"."enum_gift_editions_theme" AS ENUM('christmas', 'new_year', 'anniversary', 'guinea', 'cameroon', 'partner', 'classic');
  CREATE TYPE "public"."enum_gift_editions_country" AS ENUM('GN', 'CM');
  CREATE TYPE "public"."enum_gift_cards_history_event" AS ENUM('created', 'handed_over', 'claimed', 'status', 'note');
  CREATE TYPE "public"."enum_gift_cards_plan" AS ENUM('starter', 'popular');
  CREATE TYPE "public"."enum_gift_cards_schedule" AS ENUM('full_time', 'part_time');
  CREATE TYPE "public"."enum_gift_cards_status" AS ENUM('available', 'handed_over', 'claimed', 'in_progress', 'used', 'expired', 'void');
  CREATE TYPE "public"."enum_gift_calendar_occasions_theme" AS ENUM('christmas', 'new_year', 'anniversary', 'guinea', 'cameroon', 'partner', 'classic');
  CREATE TYPE "public"."enum_gift_calendar_occasions_country" AS ENUM('GN', 'CM');
  CREATE TYPE "public"."enum_gift_calendar_allocation_plan" AS ENUM('starter', 'popular');
  CREATE TYPE "public"."enum_gift_calendar_allocation_schedule" AS ENUM('full_time', 'part_time');
  CREATE TABLE "gift_editions_allocation" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"plan" "enum_gift_editions_allocation_plan" NOT NULL,
  	"schedule" "enum_gift_editions_allocation_schedule" NOT NULL,
  	"days" numeric NOT NULL,
  	"count" numeric NOT NULL
  );
  
  CREATE TABLE "gift_editions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_gift_editions_status" DEFAULT 'draft' NOT NULL,
  	"visibility" "enum_gift_editions_visibility" DEFAULT 'public' NOT NULL,
  	"theme" "enum_gift_editions_theme" DEFAULT 'classic' NOT NULL,
  	"country" "enum_gift_editions_country",
  	"occasion" varchar,
  	"year" numeric,
  	"starts_at" timestamp(3) with time zone NOT NULL,
  	"ends_at" timestamp(3) with time zone NOT NULL,
  	"claim_until" timestamp(3) with time zone NOT NULL,
  	"validity_months" numeric DEFAULT 6 NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "gift_editions_locales" (
  	"name" varchar NOT NULL,
  	"message" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "gift_cards_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"at" timestamp(3) with time zone NOT NULL,
  	"event" "enum_gift_cards_history_event" NOT NULL,
  	"by" varchar,
  	"detail" varchar
  );
  
  CREATE TABLE "gift_cards" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"code" varchar,
  	"edition_id" integer NOT NULL,
  	"number" numeric NOT NULL,
  	"recipient_name" varchar,
  	"offered_by" varchar DEFAULT 'MRVIN100',
  	"plan" "enum_gift_cards_plan" NOT NULL,
  	"schedule" "enum_gift_cards_schedule" NOT NULL,
  	"days" numeric NOT NULL,
  	"value_usd" numeric NOT NULL,
  	"status" "enum_gift_cards_status" DEFAULT 'available' NOT NULL,
  	"claim_name" varchar,
  	"claim_company" varchar,
  	"claim_email" varchar,
  	"claim_phone" varchar,
  	"claim_given_by" varchar,
  	"claim_project" varchar,
  	"claim_claimed_at" timestamp(3) with time zone,
  	"claim_expires_at" timestamp(3) with time zone,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "gift_cards_locales" (
  	"plan_name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "gift_calendar_occasions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"month" numeric NOT NULL,
  	"day" numeric NOT NULL,
  	"theme" "enum_gift_calendar_occasions_theme" DEFAULT 'classic' NOT NULL,
  	"country" "enum_gift_calendar_occasions_country"
  );
  
  CREATE TABLE "gift_calendar_occasions_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "gift_calendar_allocation" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"plan" "enum_gift_calendar_allocation_plan" NOT NULL,
  	"schedule" "enum_gift_calendar_allocation_schedule" NOT NULL,
  	"days" numeric NOT NULL,
  	"count" numeric NOT NULL
  );
  
  CREATE TABLE "gift_calendar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"lead_days" numeric DEFAULT 14 NOT NULL,
  	"show_days_after" numeric DEFAULT 7 NOT NULL,
  	"claim_days_after" numeric DEFAULT 45 NOT NULL,
  	"validity_months" numeric DEFAULT 6 NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "gift_editions_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "gift_cards_id" integer;
  ALTER TABLE "gift_editions_allocation" ADD CONSTRAINT "gift_editions_allocation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_editions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_editions_locales" ADD CONSTRAINT "gift_editions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_editions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_cards_history" ADD CONSTRAINT "gift_cards_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_cards" ADD CONSTRAINT "gift_cards_edition_id_gift_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."gift_editions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gift_cards_locales" ADD CONSTRAINT "gift_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_calendar_occasions" ADD CONSTRAINT "gift_calendar_occasions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_calendar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_calendar_occasions_locales" ADD CONSTRAINT "gift_calendar_occasions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_calendar_occasions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_calendar_allocation" ADD CONSTRAINT "gift_calendar_allocation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_calendar"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "gift_editions_allocation_order_idx" ON "gift_editions_allocation" USING btree ("_order");
  CREATE INDEX "gift_editions_allocation_parent_id_idx" ON "gift_editions_allocation" USING btree ("_parent_id");
  CREATE INDEX "gift_editions_updated_at_idx" ON "gift_editions" USING btree ("updated_at");
  CREATE INDEX "gift_editions_created_at_idx" ON "gift_editions" USING btree ("created_at");
  CREATE UNIQUE INDEX "gift_editions_locales_locale_parent_id_unique" ON "gift_editions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "gift_editions_locales_parent_id_idx" ON "gift_editions_locales" USING btree ("_parent_id");
  CREATE INDEX "gift_cards_history_order_idx" ON "gift_cards_history" USING btree ("_order");
  CREATE INDEX "gift_cards_history_parent_id_idx" ON "gift_cards_history" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "gift_cards_code_idx" ON "gift_cards" USING btree ("code");
  CREATE INDEX "gift_cards_edition_idx" ON "gift_cards" USING btree ("edition_id");
  CREATE INDEX "gift_cards_updated_at_idx" ON "gift_cards" USING btree ("updated_at");
  CREATE INDEX "gift_cards_created_at_idx" ON "gift_cards" USING btree ("created_at");
  CREATE UNIQUE INDEX "gift_cards_locales_locale_parent_id_unique" ON "gift_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "gift_cards_locales_parent_id_idx" ON "gift_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "gift_calendar_occasions_order_idx" ON "gift_calendar_occasions" USING btree ("_order");
  CREATE INDEX "gift_calendar_occasions_parent_id_idx" ON "gift_calendar_occasions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "gift_calendar_occasions_locales_locale_parent_id_unique" ON "gift_calendar_occasions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "gift_calendar_occasions_locales_parent_id_idx" ON "gift_calendar_occasions_locales" USING btree ("_parent_id");
  CREATE INDEX "gift_calendar_allocation_order_idx" ON "gift_calendar_allocation" USING btree ("_order");
  CREATE INDEX "gift_calendar_allocation_parent_id_idx" ON "gift_calendar_allocation" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_gift_editions_fk" FOREIGN KEY ("gift_editions_id") REFERENCES "public"."gift_editions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_gift_cards_fk" FOREIGN KEY ("gift_cards_id") REFERENCES "public"."gift_cards"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_gift_editions_id_idx" ON "payload_locked_documents_rels" USING btree ("gift_editions_id");
  CREATE INDEX "payload_locked_documents_rels_gift_cards_id_idx" ON "payload_locked_documents_rels" USING btree ("gift_cards_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "gift_editions_allocation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_editions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_editions_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_cards_history" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_cards_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_calendar_occasions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_calendar_occasions_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_calendar_allocation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gift_calendar" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "gift_editions_allocation" CASCADE;
  DROP TABLE "gift_editions" CASCADE;
  DROP TABLE "gift_editions_locales" CASCADE;
  DROP TABLE "gift_cards_history" CASCADE;
  DROP TABLE "gift_cards" CASCADE;
  DROP TABLE "gift_cards_locales" CASCADE;
  DROP TABLE "gift_calendar_occasions" CASCADE;
  DROP TABLE "gift_calendar_occasions_locales" CASCADE;
  DROP TABLE "gift_calendar_allocation" CASCADE;
  DROP TABLE "gift_calendar" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_gift_editions_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_gift_cards_fk";
  
  DROP INDEX IF EXISTS "payload_locked_documents_rels_gift_editions_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_gift_cards_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "gift_editions_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "gift_cards_id";
  DROP TYPE "public"."enum_gift_editions_allocation_plan";
  DROP TYPE "public"."enum_gift_editions_allocation_schedule";
  DROP TYPE "public"."enum_gift_editions_status";
  DROP TYPE "public"."enum_gift_editions_visibility";
  DROP TYPE "public"."enum_gift_editions_theme";
  DROP TYPE "public"."enum_gift_editions_country";
  DROP TYPE "public"."enum_gift_cards_history_event";
  DROP TYPE "public"."enum_gift_cards_plan";
  DROP TYPE "public"."enum_gift_cards_schedule";
  DROP TYPE "public"."enum_gift_cards_status";
  DROP TYPE "public"."enum_gift_calendar_occasions_theme";
  DROP TYPE "public"."enum_gift_calendar_occasions_country";
  DROP TYPE "public"."enum_gift_calendar_allocation_plan";
  DROP TYPE "public"."enum_gift_calendar_allocation_schedule";`)
}

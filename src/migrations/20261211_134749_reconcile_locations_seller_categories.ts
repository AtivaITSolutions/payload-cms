import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Reconciles schema drift: creates the `locations` and `seller_categories`
 * collections and adds the `posts.author` group columns. These were added to the
 * Payload config via dev "push" and never got their own migration, so they are
 * missing from production (the industries migration deliberately skipped them).
 * This migration adds exactly what production lacks, without touching existing data.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  // --- locations collection + posts.author columns ---
  await db.execute(sql`
  -- locations enums;
  CREATE TYPE "public"."enum_locations_service" AS ENUM('Local SEO', 'National SEO', 'eCommerce SEO', 'Enterprise SEO', 'Pay Per Click (PPC)', 'Social Media Marketing', 'Website Design & Development');
  CREATE TYPE "public"."enum_locations_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__locations_v_version_service" AS ENUM('Local SEO', 'National SEO', 'eCommerce SEO', 'Enterprise SEO', 'Pay Per Click (PPC)', 'Social Media Marketing', 'Website Design & Development');
  CREATE TYPE "public"."enum__locations_v_version_status" AS ENUM('draft', 'published');
  -- locations tables;
  CREATE TABLE "locations_areas_served" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  CREATE TABLE "locations_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"desc" varchar
  );
  CREATE TABLE "locations_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  CREATE TABLE "locations_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  CREATE TABLE "locations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"city" varchar,
  	"state" varchar,
  	"state_code" varchar,
  	"service" "enum_locations_service" DEFAULT 'Local SEO',
  	"title" varchar,
  	"slug" varchar,
  	"hero_image_id" integer,
  	"tagline" varchar,
  	"overview_lead" varchar,
  	"overview_body" varchar,
  	"order" numeric DEFAULT 0,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"seo_no_index" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_locations_status" DEFAULT 'draft'
  );
  CREATE TABLE "_locations_v_version_areas_served" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"_uuid" varchar
  );
  CREATE TABLE "_locations_v_version_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"desc" varchar,
  	"_uuid" varchar
  );
  CREATE TABLE "_locations_v_version_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  CREATE TABLE "_locations_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  CREATE TABLE "_locations_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_city" varchar,
  	"version_state" varchar,
  	"version_state_code" varchar,
  	"version_service" "enum__locations_v_version_service" DEFAULT 'Local SEO',
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_hero_image_id" integer,
  	"version_tagline" varchar,
  	"version_overview_lead" varchar,
  	"version_overview_body" varchar,
  	"version_order" numeric DEFAULT 0,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_seo_no_index" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__locations_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  -- new relationship + posts.author columns on existing tables;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "locations_id" integer;
  ALTER TABLE "posts" ADD COLUMN "author_name" varchar;
  ALTER TABLE "posts" ADD COLUMN "author_role" varchar DEFAULT 'Editor';
  ALTER TABLE "posts" ADD COLUMN "author_avatar_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_author_name" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_author_role" varchar DEFAULT 'Editor';
  ALTER TABLE "_posts_v" ADD COLUMN "version_author_avatar_id" integer;
  -- locations foreign keys;
  ALTER TABLE "locations_areas_served" ADD CONSTRAINT "locations_areas_served_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_features" ADD CONSTRAINT "locations_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_stats" ADD CONSTRAINT "locations_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_faqs" ADD CONSTRAINT "locations_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations" ADD CONSTRAINT "locations_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "locations" ADD CONSTRAINT "locations_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_locations_v_version_areas_served" ADD CONSTRAINT "_locations_v_version_areas_served_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_version_features" ADD CONSTRAINT "_locations_v_version_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_version_stats" ADD CONSTRAINT "_locations_v_version_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_version_faqs" ADD CONSTRAINT "_locations_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v" ADD CONSTRAINT "_locations_v_parent_id_locations_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_locations_v" ADD CONSTRAINT "_locations_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_locations_v" ADD CONSTRAINT "_locations_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_locations_fk" FOREIGN KEY ("locations_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_author_avatar_id_media_id_fk" FOREIGN KEY ("author_avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_author_avatar_id_media_id_fk" FOREIGN KEY ("version_author_avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  -- locations indexes;
  CREATE INDEX "locations_areas_served_order_idx" ON "locations_areas_served" USING btree ("_order");
  CREATE INDEX "locations_areas_served_parent_id_idx" ON "locations_areas_served" USING btree ("_parent_id");
  CREATE INDEX "locations_features_order_idx" ON "locations_features" USING btree ("_order");
  CREATE INDEX "locations_features_parent_id_idx" ON "locations_features" USING btree ("_parent_id");
  CREATE INDEX "locations_stats_order_idx" ON "locations_stats" USING btree ("_order");
  CREATE INDEX "locations_stats_parent_id_idx" ON "locations_stats" USING btree ("_parent_id");
  CREATE INDEX "locations_faqs_order_idx" ON "locations_faqs" USING btree ("_order");
  CREATE INDEX "locations_faqs_parent_id_idx" ON "locations_faqs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_slug_idx" ON "locations" USING btree ("slug");
  CREATE INDEX "locations_hero_image_idx" ON "locations" USING btree ("hero_image_id");
  CREATE INDEX "locations_seo_seo_image_idx" ON "locations" USING btree ("seo_image_id");
  CREATE INDEX "locations_updated_at_idx" ON "locations" USING btree ("updated_at");
  CREATE INDEX "locations_created_at_idx" ON "locations" USING btree ("created_at");
  CREATE INDEX "locations__status_idx" ON "locations" USING btree ("_status");
  CREATE INDEX "_locations_v_version_areas_served_order_idx" ON "_locations_v_version_areas_served" USING btree ("_order");
  CREATE INDEX "_locations_v_version_areas_served_parent_id_idx" ON "_locations_v_version_areas_served" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_version_features_order_idx" ON "_locations_v_version_features" USING btree ("_order");
  CREATE INDEX "_locations_v_version_features_parent_id_idx" ON "_locations_v_version_features" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_version_stats_order_idx" ON "_locations_v_version_stats" USING btree ("_order");
  CREATE INDEX "_locations_v_version_stats_parent_id_idx" ON "_locations_v_version_stats" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_version_faqs_order_idx" ON "_locations_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_locations_v_version_faqs_parent_id_idx" ON "_locations_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_parent_idx" ON "_locations_v" USING btree ("parent_id");
  CREATE INDEX "_locations_v_version_version_slug_idx" ON "_locations_v" USING btree ("version_slug");
  CREATE INDEX "_locations_v_version_version_hero_image_idx" ON "_locations_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_locations_v_version_seo_version_seo_image_idx" ON "_locations_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_locations_v_version_version_updated_at_idx" ON "_locations_v" USING btree ("version_updated_at");
  CREATE INDEX "_locations_v_version_version_created_at_idx" ON "_locations_v" USING btree ("version_created_at");
  CREATE INDEX "_locations_v_version_version__status_idx" ON "_locations_v" USING btree ("version__status");
  CREATE INDEX "_locations_v_created_at_idx" ON "_locations_v" USING btree ("created_at");
  CREATE INDEX "_locations_v_updated_at_idx" ON "_locations_v" USING btree ("updated_at");
  CREATE INDEX "_locations_v_latest_idx" ON "_locations_v" USING btree ("latest");
  CREATE INDEX "payload_locked_documents_rels_locations_id_idx" ON "payload_locked_documents_rels" USING btree ("locations_id");
  CREATE INDEX "posts_author_author_avatar_idx" ON "posts" USING btree ("author_avatar_id");
  CREATE INDEX "_posts_v_version_author_version_author_avatar_idx" ON "_posts_v" USING btree ("version_author_avatar_id");`)

  // --- seller_categories collection ---
  await db.execute(sql`
  CREATE TYPE "public"."enum_seller_categories_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__seller_categories_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "seller_categories_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "seller_categories_services_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "seller_categories_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"desc" varchar
  );
  
  CREATE TABLE "seller_categories_why_choose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"desc" varchar
  );
  
  CREATE TABLE "seller_categories_process" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"desc" varchar
  );
  
  CREATE TABLE "seller_categories_subcategories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "seller_categories_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"term" varchar
  );
  
  CREATE TABLE "seller_categories_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "seller_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"icon" varchar,
  	"summary" varchar,
  	"kicker" varchar,
  	"hero_heading" varchar,
  	"hero_intro" varchar,
  	"cta_heading" varchar,
  	"cta_body" varchar,
  	"slug" varchar,
  	"order" numeric DEFAULT 0,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"seo_no_index" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_seller_categories_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_seller_categories_v_version_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seller_categories_v_version_services_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seller_categories_v_version_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"desc" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seller_categories_v_version_why_choose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"desc" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seller_categories_v_version_process" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"desc" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seller_categories_v_version_subcategories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seller_categories_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"term" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seller_categories_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seller_categories_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_icon" varchar,
  	"version_summary" varchar,
  	"version_kicker" varchar,
  	"version_hero_heading" varchar,
  	"version_hero_intro" varchar,
  	"version_cta_heading" varchar,
  	"version_cta_body" varchar,
  	"version_slug" varchar,
  	"version_order" numeric DEFAULT 0,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_seo_no_index" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__seller_categories_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "seller_categories_id" integer;
  ALTER TABLE "seller_categories_stats" ADD CONSTRAINT "seller_categories_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seller_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seller_categories_services_bullets" ADD CONSTRAINT "seller_categories_services_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seller_categories_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seller_categories_services" ADD CONSTRAINT "seller_categories_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seller_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seller_categories_why_choose" ADD CONSTRAINT "seller_categories_why_choose_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seller_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seller_categories_process" ADD CONSTRAINT "seller_categories_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seller_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seller_categories_subcategories" ADD CONSTRAINT "seller_categories_subcategories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seller_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seller_categories_keywords" ADD CONSTRAINT "seller_categories_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seller_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seller_categories_faqs" ADD CONSTRAINT "seller_categories_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seller_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seller_categories" ADD CONSTRAINT "seller_categories_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_seller_categories_v_version_stats" ADD CONSTRAINT "_seller_categories_v_version_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seller_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seller_categories_v_version_services_bullets" ADD CONSTRAINT "_seller_categories_v_version_services_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seller_categories_v_version_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seller_categories_v_version_services" ADD CONSTRAINT "_seller_categories_v_version_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seller_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seller_categories_v_version_why_choose" ADD CONSTRAINT "_seller_categories_v_version_why_choose_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seller_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seller_categories_v_version_process" ADD CONSTRAINT "_seller_categories_v_version_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seller_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seller_categories_v_version_subcategories" ADD CONSTRAINT "_seller_categories_v_version_subcategories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seller_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seller_categories_v_version_keywords" ADD CONSTRAINT "_seller_categories_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seller_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seller_categories_v_version_faqs" ADD CONSTRAINT "_seller_categories_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seller_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seller_categories_v" ADD CONSTRAINT "_seller_categories_v_parent_id_seller_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."seller_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_seller_categories_v" ADD CONSTRAINT "_seller_categories_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "seller_categories_stats_order_idx" ON "seller_categories_stats" USING btree ("_order");
  CREATE INDEX "seller_categories_stats_parent_id_idx" ON "seller_categories_stats" USING btree ("_parent_id");
  CREATE INDEX "seller_categories_services_bullets_order_idx" ON "seller_categories_services_bullets" USING btree ("_order");
  CREATE INDEX "seller_categories_services_bullets_parent_id_idx" ON "seller_categories_services_bullets" USING btree ("_parent_id");
  CREATE INDEX "seller_categories_services_order_idx" ON "seller_categories_services" USING btree ("_order");
  CREATE INDEX "seller_categories_services_parent_id_idx" ON "seller_categories_services" USING btree ("_parent_id");
  CREATE INDEX "seller_categories_why_choose_order_idx" ON "seller_categories_why_choose" USING btree ("_order");
  CREATE INDEX "seller_categories_why_choose_parent_id_idx" ON "seller_categories_why_choose" USING btree ("_parent_id");
  CREATE INDEX "seller_categories_process_order_idx" ON "seller_categories_process" USING btree ("_order");
  CREATE INDEX "seller_categories_process_parent_id_idx" ON "seller_categories_process" USING btree ("_parent_id");
  CREATE INDEX "seller_categories_subcategories_order_idx" ON "seller_categories_subcategories" USING btree ("_order");
  CREATE INDEX "seller_categories_subcategories_parent_id_idx" ON "seller_categories_subcategories" USING btree ("_parent_id");
  CREATE INDEX "seller_categories_keywords_order_idx" ON "seller_categories_keywords" USING btree ("_order");
  CREATE INDEX "seller_categories_keywords_parent_id_idx" ON "seller_categories_keywords" USING btree ("_parent_id");
  CREATE INDEX "seller_categories_faqs_order_idx" ON "seller_categories_faqs" USING btree ("_order");
  CREATE INDEX "seller_categories_faqs_parent_id_idx" ON "seller_categories_faqs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "seller_categories_slug_idx" ON "seller_categories" USING btree ("slug");
  CREATE INDEX "seller_categories_seo_seo_image_idx" ON "seller_categories" USING btree ("seo_image_id");
  CREATE INDEX "seller_categories_updated_at_idx" ON "seller_categories" USING btree ("updated_at");
  CREATE INDEX "seller_categories_created_at_idx" ON "seller_categories" USING btree ("created_at");
  CREATE INDEX "seller_categories__status_idx" ON "seller_categories" USING btree ("_status");
  CREATE INDEX "_seller_categories_v_version_stats_order_idx" ON "_seller_categories_v_version_stats" USING btree ("_order");
  CREATE INDEX "_seller_categories_v_version_stats_parent_id_idx" ON "_seller_categories_v_version_stats" USING btree ("_parent_id");
  CREATE INDEX "_seller_categories_v_version_services_bullets_order_idx" ON "_seller_categories_v_version_services_bullets" USING btree ("_order");
  CREATE INDEX "_seller_categories_v_version_services_bullets_parent_id_idx" ON "_seller_categories_v_version_services_bullets" USING btree ("_parent_id");
  CREATE INDEX "_seller_categories_v_version_services_order_idx" ON "_seller_categories_v_version_services" USING btree ("_order");
  CREATE INDEX "_seller_categories_v_version_services_parent_id_idx" ON "_seller_categories_v_version_services" USING btree ("_parent_id");
  CREATE INDEX "_seller_categories_v_version_why_choose_order_idx" ON "_seller_categories_v_version_why_choose" USING btree ("_order");
  CREATE INDEX "_seller_categories_v_version_why_choose_parent_id_idx" ON "_seller_categories_v_version_why_choose" USING btree ("_parent_id");
  CREATE INDEX "_seller_categories_v_version_process_order_idx" ON "_seller_categories_v_version_process" USING btree ("_order");
  CREATE INDEX "_seller_categories_v_version_process_parent_id_idx" ON "_seller_categories_v_version_process" USING btree ("_parent_id");
  CREATE INDEX "_seller_categories_v_version_subcategories_order_idx" ON "_seller_categories_v_version_subcategories" USING btree ("_order");
  CREATE INDEX "_seller_categories_v_version_subcategories_parent_id_idx" ON "_seller_categories_v_version_subcategories" USING btree ("_parent_id");
  CREATE INDEX "_seller_categories_v_version_keywords_order_idx" ON "_seller_categories_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_seller_categories_v_version_keywords_parent_id_idx" ON "_seller_categories_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_seller_categories_v_version_faqs_order_idx" ON "_seller_categories_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_seller_categories_v_version_faqs_parent_id_idx" ON "_seller_categories_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_seller_categories_v_parent_idx" ON "_seller_categories_v" USING btree ("parent_id");
  CREATE INDEX "_seller_categories_v_version_version_slug_idx" ON "_seller_categories_v" USING btree ("version_slug");
  CREATE INDEX "_seller_categories_v_version_seo_version_seo_image_idx" ON "_seller_categories_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_seller_categories_v_version_version_updated_at_idx" ON "_seller_categories_v" USING btree ("version_updated_at");
  CREATE INDEX "_seller_categories_v_version_version_created_at_idx" ON "_seller_categories_v" USING btree ("version_created_at");
  CREATE INDEX "_seller_categories_v_version_version__status_idx" ON "_seller_categories_v" USING btree ("version__status");
  CREATE INDEX "_seller_categories_v_created_at_idx" ON "_seller_categories_v" USING btree ("created_at");
  CREATE INDEX "_seller_categories_v_updated_at_idx" ON "_seller_categories_v" USING btree ("updated_at");
  CREATE INDEX "_seller_categories_v_latest_idx" ON "_seller_categories_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_seller_categories_fk" FOREIGN KEY ("seller_categories_id") REFERENCES "public"."seller_categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_seller_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("seller_categories_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "seller_categories_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "seller_categories_services_bullets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "seller_categories_services" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "seller_categories_why_choose" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "seller_categories_process" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "seller_categories_subcategories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "seller_categories_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "seller_categories_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "seller_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v_version_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v_version_services_bullets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v_version_services" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v_version_why_choose" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v_version_process" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v_version_subcategories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v_version_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_seller_categories_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "seller_categories_stats" CASCADE;
  DROP TABLE "seller_categories_services_bullets" CASCADE;
  DROP TABLE "seller_categories_services" CASCADE;
  DROP TABLE "seller_categories_why_choose" CASCADE;
  DROP TABLE "seller_categories_process" CASCADE;
  DROP TABLE "seller_categories_subcategories" CASCADE;
  DROP TABLE "seller_categories_keywords" CASCADE;
  DROP TABLE "seller_categories_faqs" CASCADE;
  DROP TABLE "seller_categories" CASCADE;
  DROP TABLE "_seller_categories_v_version_stats" CASCADE;
  DROP TABLE "_seller_categories_v_version_services_bullets" CASCADE;
  DROP TABLE "_seller_categories_v_version_services" CASCADE;
  DROP TABLE "_seller_categories_v_version_why_choose" CASCADE;
  DROP TABLE "_seller_categories_v_version_process" CASCADE;
  DROP TABLE "_seller_categories_v_version_subcategories" CASCADE;
  DROP TABLE "_seller_categories_v_version_keywords" CASCADE;
  DROP TABLE "_seller_categories_v_version_faqs" CASCADE;
  DROP TABLE "_seller_categories_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_seller_categories_fk";
  
  DROP INDEX "payload_locked_documents_rels_seller_categories_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "seller_categories_id";
  DROP TYPE "public"."enum_seller_categories_status";
  DROP TYPE "public"."enum__seller_categories_v_version_status";`)
  await db.execute(sql`
  DROP TABLE "locations_areas_served" CASCADE;
  DROP TABLE "locations_features" CASCADE;
  DROP TABLE "locations_stats" CASCADE;
  DROP TABLE "locations_faqs" CASCADE;
  DROP TABLE "locations" CASCADE;
  DROP TABLE "_locations_v_version_areas_served" CASCADE;
  DROP TABLE "_locations_v_version_features" CASCADE;
  DROP TABLE "_locations_v_version_stats" CASCADE;
  DROP TABLE "_locations_v_version_faqs" CASCADE;
  DROP TABLE "_locations_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "locations_id";
  ALTER TABLE "posts" DROP COLUMN IF EXISTS "author_name";
  ALTER TABLE "posts" DROP COLUMN IF EXISTS "author_role";
  ALTER TABLE "posts" DROP COLUMN IF EXISTS "author_avatar_id";
  ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_author_name";
  ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_author_role";
  ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_author_avatar_id";
  DROP TYPE IF EXISTS "public"."enum_locations_service";
  DROP TYPE IF EXISTS "public"."enum_locations_status";
  DROP TYPE IF EXISTS "public"."enum__locations_v_version_service";
  DROP TYPE IF EXISTS "public"."enum__locations_v_version_status";`)
}

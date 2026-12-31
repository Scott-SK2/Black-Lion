import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('fr', 'en', 'nl');
  CREATE TYPE "public"."enum_expertises_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum__expertises_v_version_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum_realisations_categorie" AS ENUM('artistes', 'concerts', 'prives', 'entreprises');
  CREATE TYPE "public"."enum_realisations_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum__realisations_v_version_categorie" AS ENUM('artistes', 'concerts', 'prives', 'entreprises');
  CREATE TYPE "public"."enum__realisations_v_version_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum_temoignages_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum__temoignages_v_version_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum_faq_theme" AS ENUM('prestations', 'devis', 'legal', 'confidentialite');
  CREATE TYPE "public"."enum_faq_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum__faq_v_version_theme" AS ENUM('prestations', 'devis', 'legal', 'confidentialite');
  CREATE TYPE "public"."enum__faq_v_version_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum_pages_cle" AS ENUM('accueil', 'a-propos', 'mentions-legales', 'confidentialite', 'cookies');
  CREATE TYPE "public"."enum_pages_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum__pages_v_version_cle" AS ENUM('accueil', 'a-propos', 'mentions-legales', 'confidentialite', 'cookies');
  CREATE TYPE "public"."enum__pages_v_version_statut" AS ENUM('brouillon', 'relecture', 'publie', 'archive');
  CREATE TYPE "public"."enum_demandes_origine" AS ENUM('devis', 'contact');
  CREATE TYPE "public"."enum_demandes_statut" AS ENUM('nouvelle', 'a_traiter', 'en_cours', 'cloturee', 'archivee');
  CREATE TYPE "public"."enum_demandes_email_notification" AS ENUM('en_attente', 'envoye', 'echec');
  CREATE TYPE "public"."enum_demandes_email_accuse" AS ENUM('en_attente', 'envoye', 'echec');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editeur', 'commercial');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'envoyerEmailsDemande', 'purgerDonnees');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'envoyerEmailsDemande', 'purgerDonnees');
  CREATE TYPE "public"."enum_reglages_langues_actives" AS ENUM('fr', 'en', 'nl');
  CREATE TYPE "public"."enum_reglages_reseaux_plateforme" AS ENUM('Instagram', 'LinkedIn', 'Facebook', 'TikTok', 'YouTube', 'X');
  CREATE TYPE "public"."enum__reglages_v_version_langues_actives" AS ENUM('fr', 'en', 'nl');
  CREATE TYPE "public"."enum__reglages_v_version_reseaux_plateforme" AS ENUM('Instagram', 'LinkedIn', 'Facebook', 'TikTok', 'YouTube', 'X');
  CREATE TABLE "expertises_besoins" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texte" varchar NOT NULL
  );
  
  CREATE TABLE "expertises" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"affiche_taille" boolean DEFAULT true,
  	"ordre" numeric DEFAULT 0,
  	"statut" "enum_expertises_statut" DEFAULT 'brouillon' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "expertises_locales" (
  	"titre" varchar NOT NULL,
  	"slug" varchar,
  	"resume" varchar,
  	"clients" varchar,
  	"corps" jsonb,
  	"seo_titre" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "expertises_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"faq_id" integer
  );
  
  CREATE TABLE "_expertises_v_version_besoins" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"texte" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_expertises_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_image_id" integer,
  	"version_affiche_taille" boolean DEFAULT true,
  	"version_ordre" numeric DEFAULT 0,
  	"version_statut" "enum__expertises_v_version_statut" DEFAULT 'brouillon' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_expertises_v_locales" (
  	"version_titre" varchar NOT NULL,
  	"version_slug" varchar,
  	"version_resume" varchar,
  	"version_clients" varchar,
  	"version_corps" jsonb,
  	"version_seo_titre" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_expertises_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"faq_id" integer
  );
  
  CREATE TABLE "realisations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"categorie" "enum_realisations_categorie" NOT NULL,
  	"annee" numeric,
  	"client" varchar,
  	"accord_id" integer,
  	"accord_date" timestamp(3) with time zone,
  	"statut" "enum_realisations_statut" DEFAULT 'brouillon' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "realisations_locales" (
  	"titre" varchar NOT NULL,
  	"slug" varchar,
  	"contexte" varchar,
  	"apport" varchar,
  	"seo_titre" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "realisations_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_realisations_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_categorie" "enum__realisations_v_version_categorie" NOT NULL,
  	"version_annee" numeric,
  	"version_client" varchar,
  	"version_accord_id" integer,
  	"version_accord_date" timestamp(3) with time zone,
  	"version_statut" "enum__realisations_v_version_statut" DEFAULT 'brouillon' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_realisations_v_locales" (
  	"version_titre" varchar NOT NULL,
  	"version_slug" varchar,
  	"version_contexte" varchar,
  	"version_apport" varchar,
  	"version_seo_titre" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_realisations_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "temoignages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom_public" varchar NOT NULL,
  	"logo_id" integer,
  	"accord_id" integer,
  	"ordre" numeric DEFAULT 0,
  	"statut" "enum_temoignages_statut" DEFAULT 'brouillon' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "temoignages_locales" (
  	"texte" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_temoignages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_nom_public" varchar NOT NULL,
  	"version_logo_id" integer,
  	"version_accord_id" integer,
  	"version_ordre" numeric DEFAULT 0,
  	"version_statut" "enum__temoignages_v_version_statut" DEFAULT 'brouillon' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_temoignages_v_locales" (
  	"version_texte" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "faq" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"theme" "enum_faq_theme" DEFAULT 'prestations' NOT NULL,
  	"ordre" numeric DEFAULT 0,
  	"statut" "enum_faq_statut" DEFAULT 'brouillon' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "faq_locales" (
  	"question" varchar NOT NULL,
  	"reponse" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_faq_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_theme" "enum__faq_v_version_theme" DEFAULT 'prestations' NOT NULL,
  	"version_ordre" numeric DEFAULT 0,
  	"version_statut" "enum__faq_v_version_statut" DEFAULT 'brouillon' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_faq_v_locales" (
  	"version_question" varchar NOT NULL,
  	"version_reponse" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "pages_approche" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titre" varchar,
  	"texte" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cle" "enum_pages_cle" NOT NULL,
  	"image_id" integer,
  	"video_id" integer,
  	"a_propos_image_id" integer,
  	"date_mise_a_jour" timestamp(3) with time zone,
  	"statut" "enum_pages_statut" DEFAULT 'brouillon' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "pages_locales" (
  	"titre" varchar NOT NULL,
  	"chapeau" varchar,
  	"corps" jsonb,
  	"bouton_principal" varchar,
  	"a_propos_titre" varchar,
  	"a_propos_texte" varchar,
  	"appel_final" varchar,
  	"seo_titre" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_pages_v_version_approche" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titre" varchar,
  	"texte" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_cle" "enum__pages_v_version_cle" NOT NULL,
  	"version_image_id" integer,
  	"version_video_id" integer,
  	"version_a_propos_image_id" integer,
  	"version_date_mise_a_jour" timestamp(3) with time zone,
  	"version_statut" "enum__pages_v_version_statut" DEFAULT 'brouillon' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_pages_v_locales" (
  	"version_titre" varchar NOT NULL,
  	"version_chapeau" varchar,
  	"version_corps" jsonb,
  	"version_bouton_principal" varchar,
  	"version_a_propos_titre" varchar,
  	"version_a_propos_texte" varchar,
  	"version_appel_final" varchar,
  	"version_seo_titre" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"credit" varchar,
  	"licence" varchar,
  	"droits_fin" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_carte_url" varchar,
  	"sizes_carte_width" numeric,
  	"sizes_carte_height" numeric,
  	"sizes_carte_mime_type" varchar,
  	"sizes_carte_filesize" numeric,
  	"sizes_carte_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "accords" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"libelle" varchar NOT NULL,
  	"date_accord" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "demandes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"origine" "enum_demandes_origine" NOT NULL,
  	"type_prestation" varchar,
  	"expertise_id" integer,
  	"nom" varchar NOT NULL,
  	"organisation" varchar,
  	"email" varchar NOT NULL,
  	"telephone" varchar,
  	"ville" varchar,
  	"pays" varchar,
  	"periode" varchar,
  	"taille" varchar,
  	"objet" varchar,
  	"message" varchar NOT NULL,
  	"langue" varchar,
  	"statut" "enum_demandes_statut" DEFAULT 'nouvelle' NOT NULL,
  	"responsable_id" integer,
  	"note_interne" varchar,
  	"email_notification" "enum_demandes_email_notification" DEFAULT 'en_attente',
  	"email_accuse" "enum_demandes_email_accuse" DEFAULT 'en_attente',
  	"email_tentatives" numeric DEFAULT 0,
  	"email_erreur" varchar,
  	"cle_idempotence" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'editeur' NOT NULL,
  	"totp_actif" boolean DEFAULT false,
  	"totp_secret" varchar,
  	"derniere_connexion" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "journal" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"utilisateur_id" integer,
  	"action" varchar NOT NULL,
  	"objet" varchar NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "envois" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"empreinte" varchar NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"meta" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"expertises_id" integer,
  	"realisations_id" integer,
  	"temoignages_id" integer,
  	"faq_id" integer,
  	"pages_id" integer,
  	"media_id" integer,
  	"accords_id" integer,
  	"demandes_id" integer,
  	"users_id" integer,
  	"journal_id" integer,
  	"envois_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "reglages_langues_actives" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_reglages_langues_actives",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "reglages_reseaux" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"plateforme" "enum_reglages_reseaux_plateforme" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "reglages_destinataires" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "reglages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_public" boolean DEFAULT false,
  	"editeurs_peuvent_publier" boolean DEFAULT false,
  	"identite_denomination" varchar,
  	"identite_forme_juridique" varchar,
  	"identite_numero_b_c_e" varchar,
  	"identite_adresse_siege" varchar,
  	"coordonnees_email" varchar,
  	"coordonnees_telephone" varchar,
  	"alerte_admin" varchar,
  	"duree_conservation_mois" numeric DEFAULT 12 NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "reglages_locales" (
  	"identite_mention_autorisation" varchar,
  	"coordonnees_zone" varchar,
  	"coordonnees_horaires" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_reglages_v_version_langues_actives" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__reglages_v_version_langues_actives",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_reglages_v_version_reseaux" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"plateforme" "enum__reglages_v_version_reseaux_plateforme" NOT NULL,
  	"url" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_reglages_v_version_destinataires" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_reglages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_site_public" boolean DEFAULT false,
  	"version_editeurs_peuvent_publier" boolean DEFAULT false,
  	"version_identite_denomination" varchar,
  	"version_identite_forme_juridique" varchar,
  	"version_identite_numero_b_c_e" varchar,
  	"version_identite_adresse_siege" varchar,
  	"version_coordonnees_email" varchar,
  	"version_coordonnees_telephone" varchar,
  	"version_alerte_admin" varchar,
  	"version_duree_conservation_mois" numeric DEFAULT 12 NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_reglages_v_locales" (
  	"version_identite_mention_autorisation" varchar,
  	"version_coordonnees_zone" varchar,
  	"version_coordonnees_horaires" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload_jobs_stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"stats" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "expertises_besoins" ADD CONSTRAINT "expertises_besoins_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."expertises"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "expertises" ADD CONSTRAINT "expertises_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "expertises_locales" ADD CONSTRAINT "expertises_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."expertises"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "expertises_rels" ADD CONSTRAINT "expertises_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."expertises"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "expertises_rels" ADD CONSTRAINT "expertises_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_expertises_v_version_besoins" ADD CONSTRAINT "_expertises_v_version_besoins_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_expertises_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_expertises_v" ADD CONSTRAINT "_expertises_v_parent_id_expertises_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."expertises"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_expertises_v" ADD CONSTRAINT "_expertises_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_expertises_v_locales" ADD CONSTRAINT "_expertises_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_expertises_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_expertises_v_rels" ADD CONSTRAINT "_expertises_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_expertises_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_expertises_v_rels" ADD CONSTRAINT "_expertises_v_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "realisations" ADD CONSTRAINT "realisations_accord_id_accords_id_fk" FOREIGN KEY ("accord_id") REFERENCES "public"."accords"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "realisations_locales" ADD CONSTRAINT "realisations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."realisations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "realisations_rels" ADD CONSTRAINT "realisations_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."realisations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "realisations_rels" ADD CONSTRAINT "realisations_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_realisations_v" ADD CONSTRAINT "_realisations_v_parent_id_realisations_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."realisations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_realisations_v" ADD CONSTRAINT "_realisations_v_version_accord_id_accords_id_fk" FOREIGN KEY ("version_accord_id") REFERENCES "public"."accords"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_realisations_v_locales" ADD CONSTRAINT "_realisations_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_realisations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_realisations_v_rels" ADD CONSTRAINT "_realisations_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_realisations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_realisations_v_rels" ADD CONSTRAINT "_realisations_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "temoignages" ADD CONSTRAINT "temoignages_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "temoignages" ADD CONSTRAINT "temoignages_accord_id_accords_id_fk" FOREIGN KEY ("accord_id") REFERENCES "public"."accords"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "temoignages_locales" ADD CONSTRAINT "temoignages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."temoignages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_temoignages_v" ADD CONSTRAINT "_temoignages_v_parent_id_temoignages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."temoignages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_temoignages_v" ADD CONSTRAINT "_temoignages_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_temoignages_v" ADD CONSTRAINT "_temoignages_v_version_accord_id_accords_id_fk" FOREIGN KEY ("version_accord_id") REFERENCES "public"."accords"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_temoignages_v_locales" ADD CONSTRAINT "_temoignages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_temoignages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faq_locales" ADD CONSTRAINT "faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_faq_v" ADD CONSTRAINT "_faq_v_parent_id_faq_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."faq"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_faq_v_locales" ADD CONSTRAINT "_faq_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_faq_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_approche" ADD CONSTRAINT "pages_approche_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_a_propos_image_id_media_id_fk" FOREIGN KEY ("a_propos_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_approche" ADD CONSTRAINT "_pages_v_version_approche_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_video_id_media_id_fk" FOREIGN KEY ("version_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_a_propos_image_id_media_id_fk" FOREIGN KEY ("version_a_propos_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "demandes" ADD CONSTRAINT "demandes_expertise_id_expertises_id_fk" FOREIGN KEY ("expertise_id") REFERENCES "public"."expertises"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "demandes" ADD CONSTRAINT "demandes_responsable_id_users_id_fk" FOREIGN KEY ("responsable_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "journal" ADD CONSTRAINT "journal_utilisateur_id_users_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_expertises_fk" FOREIGN KEY ("expertises_id") REFERENCES "public"."expertises"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_realisations_fk" FOREIGN KEY ("realisations_id") REFERENCES "public"."realisations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_temoignages_fk" FOREIGN KEY ("temoignages_id") REFERENCES "public"."temoignages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_accords_fk" FOREIGN KEY ("accords_id") REFERENCES "public"."accords"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_demandes_fk" FOREIGN KEY ("demandes_id") REFERENCES "public"."demandes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_journal_fk" FOREIGN KEY ("journal_id") REFERENCES "public"."journal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_envois_fk" FOREIGN KEY ("envois_id") REFERENCES "public"."envois"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_langues_actives" ADD CONSTRAINT "reglages_langues_actives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_reseaux" ADD CONSTRAINT "reglages_reseaux_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_destinataires" ADD CONSTRAINT "reglages_destinataires_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_locales" ADD CONSTRAINT "reglages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_reglages_v_version_langues_actives" ADD CONSTRAINT "_reglages_v_version_langues_actives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_reglages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_reglages_v_version_reseaux" ADD CONSTRAINT "_reglages_v_version_reseaux_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_reglages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_reglages_v_version_destinataires" ADD CONSTRAINT "_reglages_v_version_destinataires_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_reglages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_reglages_v_locales" ADD CONSTRAINT "_reglages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_reglages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "expertises_besoins_order_idx" ON "expertises_besoins" USING btree ("_order");
  CREATE INDEX "expertises_besoins_parent_id_idx" ON "expertises_besoins" USING btree ("_parent_id");
  CREATE INDEX "expertises_besoins_locale_idx" ON "expertises_besoins" USING btree ("_locale");
  CREATE INDEX "expertises_image_idx" ON "expertises" USING btree ("image_id");
  CREATE INDEX "expertises_statut_idx" ON "expertises" USING btree ("statut");
  CREATE INDEX "expertises_updated_at_idx" ON "expertises" USING btree ("updated_at");
  CREATE INDEX "expertises_created_at_idx" ON "expertises" USING btree ("created_at");
  CREATE INDEX "expertises_slug_idx" ON "expertises_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "expertises_locales_locale_parent_id_unique" ON "expertises_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "expertises_locales_parent_id_idx" ON "expertises_locales" USING btree ("_parent_id");
  CREATE INDEX "expertises_rels_order_idx" ON "expertises_rels" USING btree ("order");
  CREATE INDEX "expertises_rels_parent_idx" ON "expertises_rels" USING btree ("parent_id");
  CREATE INDEX "expertises_rels_path_idx" ON "expertises_rels" USING btree ("path");
  CREATE INDEX "expertises_rels_faq_id_idx" ON "expertises_rels" USING btree ("faq_id");
  CREATE INDEX "_expertises_v_version_besoins_order_idx" ON "_expertises_v_version_besoins" USING btree ("_order");
  CREATE INDEX "_expertises_v_version_besoins_parent_id_idx" ON "_expertises_v_version_besoins" USING btree ("_parent_id");
  CREATE INDEX "_expertises_v_version_besoins_locale_idx" ON "_expertises_v_version_besoins" USING btree ("_locale");
  CREATE INDEX "_expertises_v_parent_idx" ON "_expertises_v" USING btree ("parent_id");
  CREATE INDEX "_expertises_v_version_version_image_idx" ON "_expertises_v" USING btree ("version_image_id");
  CREATE INDEX "_expertises_v_version_version_statut_idx" ON "_expertises_v" USING btree ("version_statut");
  CREATE INDEX "_expertises_v_version_version_updated_at_idx" ON "_expertises_v" USING btree ("version_updated_at");
  CREATE INDEX "_expertises_v_version_version_created_at_idx" ON "_expertises_v" USING btree ("version_created_at");
  CREATE INDEX "_expertises_v_created_at_idx" ON "_expertises_v" USING btree ("created_at");
  CREATE INDEX "_expertises_v_updated_at_idx" ON "_expertises_v" USING btree ("updated_at");
  CREATE INDEX "_expertises_v_version_version_slug_idx" ON "_expertises_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_expertises_v_locales_locale_parent_id_unique" ON "_expertises_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_expertises_v_locales_parent_id_idx" ON "_expertises_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_expertises_v_rels_order_idx" ON "_expertises_v_rels" USING btree ("order");
  CREATE INDEX "_expertises_v_rels_parent_idx" ON "_expertises_v_rels" USING btree ("parent_id");
  CREATE INDEX "_expertises_v_rels_path_idx" ON "_expertises_v_rels" USING btree ("path");
  CREATE INDEX "_expertises_v_rels_faq_id_idx" ON "_expertises_v_rels" USING btree ("faq_id");
  CREATE INDEX "realisations_accord_idx" ON "realisations" USING btree ("accord_id");
  CREATE INDEX "realisations_statut_idx" ON "realisations" USING btree ("statut");
  CREATE INDEX "realisations_updated_at_idx" ON "realisations" USING btree ("updated_at");
  CREATE INDEX "realisations_created_at_idx" ON "realisations" USING btree ("created_at");
  CREATE INDEX "realisations_slug_idx" ON "realisations_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "realisations_locales_locale_parent_id_unique" ON "realisations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "realisations_locales_parent_id_idx" ON "realisations_locales" USING btree ("_parent_id");
  CREATE INDEX "realisations_rels_order_idx" ON "realisations_rels" USING btree ("order");
  CREATE INDEX "realisations_rels_parent_idx" ON "realisations_rels" USING btree ("parent_id");
  CREATE INDEX "realisations_rels_path_idx" ON "realisations_rels" USING btree ("path");
  CREATE INDEX "realisations_rels_media_id_idx" ON "realisations_rels" USING btree ("media_id");
  CREATE INDEX "_realisations_v_parent_idx" ON "_realisations_v" USING btree ("parent_id");
  CREATE INDEX "_realisations_v_version_version_accord_idx" ON "_realisations_v" USING btree ("version_accord_id");
  CREATE INDEX "_realisations_v_version_version_statut_idx" ON "_realisations_v" USING btree ("version_statut");
  CREATE INDEX "_realisations_v_version_version_updated_at_idx" ON "_realisations_v" USING btree ("version_updated_at");
  CREATE INDEX "_realisations_v_version_version_created_at_idx" ON "_realisations_v" USING btree ("version_created_at");
  CREATE INDEX "_realisations_v_created_at_idx" ON "_realisations_v" USING btree ("created_at");
  CREATE INDEX "_realisations_v_updated_at_idx" ON "_realisations_v" USING btree ("updated_at");
  CREATE INDEX "_realisations_v_version_version_slug_idx" ON "_realisations_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_realisations_v_locales_locale_parent_id_unique" ON "_realisations_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_realisations_v_locales_parent_id_idx" ON "_realisations_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_realisations_v_rels_order_idx" ON "_realisations_v_rels" USING btree ("order");
  CREATE INDEX "_realisations_v_rels_parent_idx" ON "_realisations_v_rels" USING btree ("parent_id");
  CREATE INDEX "_realisations_v_rels_path_idx" ON "_realisations_v_rels" USING btree ("path");
  CREATE INDEX "_realisations_v_rels_media_id_idx" ON "_realisations_v_rels" USING btree ("media_id");
  CREATE INDEX "temoignages_logo_idx" ON "temoignages" USING btree ("logo_id");
  CREATE INDEX "temoignages_accord_idx" ON "temoignages" USING btree ("accord_id");
  CREATE INDEX "temoignages_statut_idx" ON "temoignages" USING btree ("statut");
  CREATE INDEX "temoignages_updated_at_idx" ON "temoignages" USING btree ("updated_at");
  CREATE INDEX "temoignages_created_at_idx" ON "temoignages" USING btree ("created_at");
  CREATE UNIQUE INDEX "temoignages_locales_locale_parent_id_unique" ON "temoignages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "temoignages_locales_parent_id_idx" ON "temoignages_locales" USING btree ("_parent_id");
  CREATE INDEX "_temoignages_v_parent_idx" ON "_temoignages_v" USING btree ("parent_id");
  CREATE INDEX "_temoignages_v_version_version_logo_idx" ON "_temoignages_v" USING btree ("version_logo_id");
  CREATE INDEX "_temoignages_v_version_version_accord_idx" ON "_temoignages_v" USING btree ("version_accord_id");
  CREATE INDEX "_temoignages_v_version_version_statut_idx" ON "_temoignages_v" USING btree ("version_statut");
  CREATE INDEX "_temoignages_v_version_version_updated_at_idx" ON "_temoignages_v" USING btree ("version_updated_at");
  CREATE INDEX "_temoignages_v_version_version_created_at_idx" ON "_temoignages_v" USING btree ("version_created_at");
  CREATE INDEX "_temoignages_v_created_at_idx" ON "_temoignages_v" USING btree ("created_at");
  CREATE INDEX "_temoignages_v_updated_at_idx" ON "_temoignages_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_temoignages_v_locales_locale_parent_id_unique" ON "_temoignages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_temoignages_v_locales_parent_id_idx" ON "_temoignages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "faq_statut_idx" ON "faq" USING btree ("statut");
  CREATE INDEX "faq_updated_at_idx" ON "faq" USING btree ("updated_at");
  CREATE INDEX "faq_created_at_idx" ON "faq" USING btree ("created_at");
  CREATE UNIQUE INDEX "faq_locales_locale_parent_id_unique" ON "faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "faq_locales_parent_id_idx" ON "faq_locales" USING btree ("_parent_id");
  CREATE INDEX "_faq_v_parent_idx" ON "_faq_v" USING btree ("parent_id");
  CREATE INDEX "_faq_v_version_version_statut_idx" ON "_faq_v" USING btree ("version_statut");
  CREATE INDEX "_faq_v_version_version_updated_at_idx" ON "_faq_v" USING btree ("version_updated_at");
  CREATE INDEX "_faq_v_version_version_created_at_idx" ON "_faq_v" USING btree ("version_created_at");
  CREATE INDEX "_faq_v_created_at_idx" ON "_faq_v" USING btree ("created_at");
  CREATE INDEX "_faq_v_updated_at_idx" ON "_faq_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_faq_v_locales_locale_parent_id_unique" ON "_faq_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_faq_v_locales_parent_id_idx" ON "_faq_v_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_approche_order_idx" ON "pages_approche" USING btree ("_order");
  CREATE INDEX "pages_approche_parent_id_idx" ON "pages_approche" USING btree ("_parent_id");
  CREATE INDEX "pages_approche_locale_idx" ON "pages_approche" USING btree ("_locale");
  CREATE UNIQUE INDEX "pages_cle_idx" ON "pages" USING btree ("cle");
  CREATE INDEX "pages_image_idx" ON "pages" USING btree ("image_id");
  CREATE INDEX "pages_video_idx" ON "pages" USING btree ("video_id");
  CREATE INDEX "pages_a_propos_a_propos_image_idx" ON "pages" USING btree ("a_propos_image_id");
  CREATE INDEX "pages_statut_idx" ON "pages" USING btree ("statut");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE UNIQUE INDEX "pages_locales_locale_parent_id_unique" ON "pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_locales_parent_id_idx" ON "pages_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_media_id_idx" ON "pages_rels" USING btree ("media_id");
  CREATE INDEX "_pages_v_version_approche_order_idx" ON "_pages_v_version_approche" USING btree ("_order");
  CREATE INDEX "_pages_v_version_approche_parent_id_idx" ON "_pages_v_version_approche" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_approche_locale_idx" ON "_pages_v_version_approche" USING btree ("_locale");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_cle_idx" ON "_pages_v" USING btree ("version_cle");
  CREATE INDEX "_pages_v_version_version_image_idx" ON "_pages_v" USING btree ("version_image_id");
  CREATE INDEX "_pages_v_version_version_video_idx" ON "_pages_v" USING btree ("version_video_id");
  CREATE INDEX "_pages_v_version_a_propos_version_a_propos_image_idx" ON "_pages_v" USING btree ("version_a_propos_image_id");
  CREATE INDEX "_pages_v_version_version_statut_idx" ON "_pages_v" USING btree ("version_statut");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_pages_v_locales_locale_parent_id_unique" ON "_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_locales_parent_id_idx" ON "_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_media_id_idx" ON "_pages_v_rels" USING btree ("media_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_carte_sizes_carte_filename_idx" ON "media" USING btree ("sizes_carte_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "media" USING btree ("sizes_large_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE INDEX "accords_updated_at_idx" ON "accords" USING btree ("updated_at");
  CREATE INDEX "accords_created_at_idx" ON "accords" USING btree ("created_at");
  CREATE UNIQUE INDEX "accords_filename_idx" ON "accords" USING btree ("filename");
  CREATE UNIQUE INDEX "demandes_reference_idx" ON "demandes" USING btree ("reference");
  CREATE INDEX "demandes_expertise_idx" ON "demandes" USING btree ("expertise_id");
  CREATE INDEX "demandes_email_idx" ON "demandes" USING btree ("email");
  CREATE INDEX "demandes_statut_idx" ON "demandes" USING btree ("statut");
  CREATE INDEX "demandes_responsable_idx" ON "demandes" USING btree ("responsable_id");
  CREATE UNIQUE INDEX "demandes_cle_idempotence_idx" ON "demandes" USING btree ("cle_idempotence");
  CREATE INDEX "demandes_updated_at_idx" ON "demandes" USING btree ("updated_at");
  CREATE INDEX "demandes_created_at_idx" ON "demandes" USING btree ("created_at");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "journal_utilisateur_idx" ON "journal" USING btree ("utilisateur_id");
  CREATE INDEX "journal_date_idx" ON "journal" USING btree ("date");
  CREATE INDEX "journal_updated_at_idx" ON "journal" USING btree ("updated_at");
  CREATE INDEX "journal_created_at_idx" ON "journal" USING btree ("created_at");
  CREATE INDEX "envois_empreinte_idx" ON "envois" USING btree ("empreinte");
  CREATE INDEX "envois_date_idx" ON "envois" USING btree ("date");
  CREATE INDEX "envois_updated_at_idx" ON "envois" USING btree ("updated_at");
  CREATE INDEX "envois_created_at_idx" ON "envois" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_expertises_id_idx" ON "payload_locked_documents_rels" USING btree ("expertises_id");
  CREATE INDEX "payload_locked_documents_rels_realisations_id_idx" ON "payload_locked_documents_rels" USING btree ("realisations_id");
  CREATE INDEX "payload_locked_documents_rels_temoignages_id_idx" ON "payload_locked_documents_rels" USING btree ("temoignages_id");
  CREATE INDEX "payload_locked_documents_rels_faq_id_idx" ON "payload_locked_documents_rels" USING btree ("faq_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_accords_id_idx" ON "payload_locked_documents_rels" USING btree ("accords_id");
  CREATE INDEX "payload_locked_documents_rels_demandes_id_idx" ON "payload_locked_documents_rels" USING btree ("demandes_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_journal_id_idx" ON "payload_locked_documents_rels" USING btree ("journal_id");
  CREATE INDEX "payload_locked_documents_rels_envois_id_idx" ON "payload_locked_documents_rels" USING btree ("envois_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "reglages_langues_actives_order_idx" ON "reglages_langues_actives" USING btree ("order");
  CREATE INDEX "reglages_langues_actives_parent_idx" ON "reglages_langues_actives" USING btree ("parent_id");
  CREATE INDEX "reglages_reseaux_order_idx" ON "reglages_reseaux" USING btree ("_order");
  CREATE INDEX "reglages_reseaux_parent_id_idx" ON "reglages_reseaux" USING btree ("_parent_id");
  CREATE INDEX "reglages_destinataires_order_idx" ON "reglages_destinataires" USING btree ("_order");
  CREATE INDEX "reglages_destinataires_parent_id_idx" ON "reglages_destinataires" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "reglages_locales_locale_parent_id_unique" ON "reglages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "reglages_locales_parent_id_idx" ON "reglages_locales" USING btree ("_parent_id");
  CREATE INDEX "_reglages_v_version_langues_actives_order_idx" ON "_reglages_v_version_langues_actives" USING btree ("order");
  CREATE INDEX "_reglages_v_version_langues_actives_parent_idx" ON "_reglages_v_version_langues_actives" USING btree ("parent_id");
  CREATE INDEX "_reglages_v_version_reseaux_order_idx" ON "_reglages_v_version_reseaux" USING btree ("_order");
  CREATE INDEX "_reglages_v_version_reseaux_parent_id_idx" ON "_reglages_v_version_reseaux" USING btree ("_parent_id");
  CREATE INDEX "_reglages_v_version_destinataires_order_idx" ON "_reglages_v_version_destinataires" USING btree ("_order");
  CREATE INDEX "_reglages_v_version_destinataires_parent_id_idx" ON "_reglages_v_version_destinataires" USING btree ("_parent_id");
  CREATE INDEX "_reglages_v_created_at_idx" ON "_reglages_v" USING btree ("created_at");
  CREATE INDEX "_reglages_v_updated_at_idx" ON "_reglages_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_reglages_v_locales_locale_parent_id_unique" ON "_reglages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_reglages_v_locales_parent_id_idx" ON "_reglages_v_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "expertises_besoins" CASCADE;
  DROP TABLE "expertises" CASCADE;
  DROP TABLE "expertises_locales" CASCADE;
  DROP TABLE "expertises_rels" CASCADE;
  DROP TABLE "_expertises_v_version_besoins" CASCADE;
  DROP TABLE "_expertises_v" CASCADE;
  DROP TABLE "_expertises_v_locales" CASCADE;
  DROP TABLE "_expertises_v_rels" CASCADE;
  DROP TABLE "realisations" CASCADE;
  DROP TABLE "realisations_locales" CASCADE;
  DROP TABLE "realisations_rels" CASCADE;
  DROP TABLE "_realisations_v" CASCADE;
  DROP TABLE "_realisations_v_locales" CASCADE;
  DROP TABLE "_realisations_v_rels" CASCADE;
  DROP TABLE "temoignages" CASCADE;
  DROP TABLE "temoignages_locales" CASCADE;
  DROP TABLE "_temoignages_v" CASCADE;
  DROP TABLE "_temoignages_v_locales" CASCADE;
  DROP TABLE "faq" CASCADE;
  DROP TABLE "faq_locales" CASCADE;
  DROP TABLE "_faq_v" CASCADE;
  DROP TABLE "_faq_v_locales" CASCADE;
  DROP TABLE "pages_approche" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_locales" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_version_approche" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_locales" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "accords" CASCADE;
  DROP TABLE "demandes" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "journal" CASCADE;
  DROP TABLE "envois" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "reglages_langues_actives" CASCADE;
  DROP TABLE "reglages_reseaux" CASCADE;
  DROP TABLE "reglages_destinataires" CASCADE;
  DROP TABLE "reglages" CASCADE;
  DROP TABLE "reglages_locales" CASCADE;
  DROP TABLE "_reglages_v_version_langues_actives" CASCADE;
  DROP TABLE "_reglages_v_version_reseaux" CASCADE;
  DROP TABLE "_reglages_v_version_destinataires" CASCADE;
  DROP TABLE "_reglages_v" CASCADE;
  DROP TABLE "_reglages_v_locales" CASCADE;
  DROP TABLE "payload_jobs_stats" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_expertises_statut";
  DROP TYPE "public"."enum__expertises_v_version_statut";
  DROP TYPE "public"."enum_realisations_categorie";
  DROP TYPE "public"."enum_realisations_statut";
  DROP TYPE "public"."enum__realisations_v_version_categorie";
  DROP TYPE "public"."enum__realisations_v_version_statut";
  DROP TYPE "public"."enum_temoignages_statut";
  DROP TYPE "public"."enum__temoignages_v_version_statut";
  DROP TYPE "public"."enum_faq_theme";
  DROP TYPE "public"."enum_faq_statut";
  DROP TYPE "public"."enum__faq_v_version_theme";
  DROP TYPE "public"."enum__faq_v_version_statut";
  DROP TYPE "public"."enum_pages_cle";
  DROP TYPE "public"."enum_pages_statut";
  DROP TYPE "public"."enum__pages_v_version_cle";
  DROP TYPE "public"."enum__pages_v_version_statut";
  DROP TYPE "public"."enum_demandes_origine";
  DROP TYPE "public"."enum_demandes_statut";
  DROP TYPE "public"."enum_demandes_email_notification";
  DROP TYPE "public"."enum_demandes_email_accuse";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  DROP TYPE "public"."enum_reglages_langues_actives";
  DROP TYPE "public"."enum_reglages_reseaux_plateforme";
  DROP TYPE "public"."enum__reglages_v_version_langues_actives";
  DROP TYPE "public"."enum__reglages_v_version_reseaux_plateforme";`)
}

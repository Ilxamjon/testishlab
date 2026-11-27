CREATE TYPE "public"."language_code" AS ENUM('kaa', 'uz', 'ru');
CREATE TYPE "public"."parent_status" AS ENUM('active', 'blocked');
CREATE TYPE "public"."student_status" AS ENUM('active', 'inactive');
CREATE TYPE "public"."otp_purpose" AS ENUM('login', 'phone_change');
CREATE TYPE "public"."consent_type" AS ENUM('terms_of_service', 'privacy_policy', 'child_data_processing');

CREATE TABLE "grades" (
  "id" serial PRIMARY KEY NOT NULL,
  "number" integer NOT NULL UNIQUE,
  "title" varchar(40) NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE TABLE "subjects" (
  "id" serial PRIMARY KEY NOT NULL,
  "code" varchar(40) NOT NULL UNIQUE,
  "name" varchar(100) NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE TABLE "grade_subjects" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "grade_id" integer NOT NULL REFERENCES "grades"("id"),
  "subject_id" integer NOT NULL REFERENCES "subjects"("id"),
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE TABLE "parents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "phone_number" varchar(20) NOT NULL,
  "preferred_language" "language_code" DEFAULT 'uz' NOT NULL,
  "status" "parent_status" DEFAULT 'active' NOT NULL,
  "phone_verified_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE TABLE "students" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "parent_id" uuid NOT NULL REFERENCES "parents"("id"),
  "full_name" varchar(120) NOT NULL,
  "grade_id" integer NOT NULL REFERENCES "grades"("id"),
  "preferred_language" "language_code" DEFAULT 'uz' NOT NULL,
  "status" "student_status" DEFAULT 'active' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE TABLE "topics" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "grade_subject_id" uuid NOT NULL REFERENCES "grade_subjects"("id"),
  "parent_topic_id" uuid,
  "slug" varchar(100) NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE TABLE "topic_translations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "topic_id" uuid NOT NULL REFERENCES "topics"("id"),
  "language" "language_code" NOT NULL,
  "title" varchar(160) NOT NULL,
  "description" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE TABLE "otp_verifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "phone_number" varchar(20) NOT NULL,
  "purpose" "otp_purpose" DEFAULT 'login' NOT NULL,
  "code_hash" varchar(255) NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "attempts" integer DEFAULT 0 NOT NULL,
  "consumed_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE TABLE "student_consents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "parent_id" uuid NOT NULL REFERENCES "parents"("id"),
  "student_id" uuid REFERENCES "students"("id"),
  "consent_type" "consent_type" NOT NULL,
  "policy_version" varchar(40) NOT NULL,
  "accepted_at" timestamptz DEFAULT now() NOT NULL,
  "revoked_at" timestamptz,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL
);

CREATE UNIQUE INDEX "grade_subjects_grade_subject_uidx" ON "grade_subjects" USING btree ("grade_id", "subject_id");
CREATE UNIQUE INDEX "parents_phone_number_uidx" ON "parents" USING btree ("phone_number");
CREATE INDEX "parents_status_idx" ON "parents" USING btree ("status");
CREATE INDEX "students_parent_id_idx" ON "students" USING btree ("parent_id");
CREATE INDEX "students_grade_id_idx" ON "students" USING btree ("grade_id");
CREATE INDEX "students_status_idx" ON "students" USING btree ("status");
CREATE INDEX "topics_grade_subject_id_idx" ON "topics" USING btree ("grade_subject_id");
CREATE UNIQUE INDEX "topics_grade_subject_slug_uidx" ON "topics" USING btree ("grade_subject_id", "slug");
CREATE UNIQUE INDEX "topic_translations_topic_language_uidx" ON "topic_translations" USING btree ("topic_id", "language");
CREATE INDEX "otp_verifications_phone_purpose_idx" ON "otp_verifications" USING btree ("phone_number", "purpose");
CREATE INDEX "otp_verifications_expires_at_idx" ON "otp_verifications" USING btree ("expires_at");
CREATE INDEX "student_consents_parent_id_idx" ON "student_consents" USING btree ("parent_id");
CREATE INDEX "student_consents_student_id_idx" ON "student_consents" USING btree ("student_id");
CREATE INDEX "student_consents_type_idx" ON "student_consents" USING btree ("consent_type");

INSERT INTO "grades" ("number", "title") VALUES (3, '3-sinf'), (4, '4-sinf')
ON CONFLICT ("number") DO NOTHING;
INSERT INTO "subjects" ("code", "name") VALUES ('mathematics', 'Matematika')
ON CONFLICT ("code") DO NOTHING;
INSERT INTO "grade_subjects" ("grade_id", "subject_id")
SELECT g."id", s."id" FROM "grades" g CROSS JOIN "subjects" s
WHERE g."number" IN (3, 4) AND s."code" = 'mathematics'
ON CONFLICT ("grade_id", "subject_id") DO NOTHING;

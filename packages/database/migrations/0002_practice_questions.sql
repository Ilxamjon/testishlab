CREATE TABLE "practice_blocks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "topic_id" uuid NOT NULL,
  "slug" varchar(100) NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "practice_questions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "block_id" uuid NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "practice_question_translations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "question_id" uuid NOT NULL,
  "language" "language_code" NOT NULL,
  "prompt" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "practice_choices" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "question_id" uuid NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_correct" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "practice_choice_translations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "choice_id" uuid NOT NULL,
  "language" "language_code" NOT NULL,
  "text" varchar(200) NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "practice_attempts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "student_id" uuid NOT NULL,
  "block_id" uuid NOT NULL,
  "correct_count" integer NOT NULL,
  "total_count" integer NOT NULL,
  "percent" integer NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "practice_attempt_answers" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "attempt_id" uuid NOT NULL,
  "question_id" uuid NOT NULL,
  "choice_id" uuid,
  "is_correct" boolean NOT NULL
);

ALTER TABLE "practice_blocks" ADD CONSTRAINT "practice_blocks_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_questions" ADD CONSTRAINT "practice_questions_block_id_practice_blocks_id_fk" FOREIGN KEY ("block_id") REFERENCES "public"."practice_blocks"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_question_translations" ADD CONSTRAINT "practice_question_translations_question_id_practice_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."practice_questions"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_choices" ADD CONSTRAINT "practice_choices_question_id_practice_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."practice_questions"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_choice_translations" ADD CONSTRAINT "practice_choice_translations_choice_id_practice_choices_id_fk" FOREIGN KEY ("choice_id") REFERENCES "public"."practice_choices"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_attempts" ADD CONSTRAINT "practice_attempts_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_attempts" ADD CONSTRAINT "practice_attempts_block_id_practice_blocks_id_fk" FOREIGN KEY ("block_id") REFERENCES "public"."practice_blocks"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_attempt_answers" ADD CONSTRAINT "practice_attempt_answers_attempt_id_practice_attempts_id_fk" FOREIGN KEY ("attempt_id") REFERENCES "public"."practice_attempts"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_attempt_answers" ADD CONSTRAINT "practice_attempt_answers_question_id_practice_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."practice_questions"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "practice_attempt_answers" ADD CONSTRAINT "practice_attempt_answers_choice_id_practice_choices_id_fk" FOREIGN KEY ("choice_id") REFERENCES "public"."practice_choices"("id") ON DELETE no action ON UPDATE no action;

CREATE INDEX "practice_blocks_topic_id_idx" ON "practice_blocks" USING btree ("topic_id");
CREATE UNIQUE INDEX "practice_blocks_topic_slug_uidx" ON "practice_blocks" USING btree ("topic_id", "slug");
CREATE INDEX "practice_questions_block_id_idx" ON "practice_questions" USING btree ("block_id");
CREATE UNIQUE INDEX "practice_question_translations_question_language_uidx" ON "practice_question_translations" USING btree ("question_id", "language");
CREATE INDEX "practice_choices_question_id_idx" ON "practice_choices" USING btree ("question_id");
CREATE UNIQUE INDEX "practice_choice_translations_choice_language_uidx" ON "practice_choice_translations" USING btree ("choice_id", "language");
CREATE INDEX "practice_attempts_student_created_idx" ON "practice_attempts" USING btree ("student_id", "created_at");
CREATE INDEX "practice_attempts_block_id_idx" ON "practice_attempts" USING btree ("block_id");
CREATE UNIQUE INDEX "practice_attempt_answers_attempt_question_uidx" ON "practice_attempt_answers" USING btree ("attempt_id", "question_id");
CREATE INDEX "practice_attempt_answers_attempt_id_idx" ON "practice_attempt_answers" USING btree ("attempt_id");

INSERT INTO "topics" ("id", "grade_subject_id", "slug", "sort_order")
SELECT '11111111-1111-4111-8111-111111111101', gs."id", 'qoshish-ayirish', 1
FROM "grade_subjects" gs
JOIN "grades" g ON g."id" = gs."grade_id"
JOIN "subjects" s ON s."id" = gs."subject_id"
WHERE g."number" = 3 AND s."code" = 'mathematics'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "topic_translations" ("topic_id", "language", "title")
VALUES
  ('11111111-1111-4111-8111-111111111101', 'uz', 'Qo‘shish va ayirish'),
  ('11111111-1111-4111-8111-111111111101', 'kaa', 'Qosıw hám alıw'),
  ('11111111-1111-4111-8111-111111111101', 'ru', 'Сложение и вычитание')
ON CONFLICT ("topic_id", "language") DO NOTHING;

INSERT INTO "practice_blocks" ("id", "topic_id", "slug", "sort_order")
VALUES ('11111111-1111-4111-8111-111111111102', '11111111-1111-4111-8111-111111111101', 'blok-1', 1)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "practice_questions" ("id", "block_id", "sort_order")
VALUES
  ('11111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111102', 1),
  ('11111111-1111-4111-8111-111111111112', '11111111-1111-4111-8111-111111111102', 2),
  ('11111111-1111-4111-8111-111111111113', '11111111-1111-4111-8111-111111111102', 3)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "practice_question_translations" ("question_id", "language", "prompt")
VALUES
  ('11111111-1111-4111-8111-111111111111', 'uz', '24 + 13 nechaga teng?'),
  ('11111111-1111-4111-8111-111111111111', 'kaa', '24 + 13 qansha?'),
  ('11111111-1111-4111-8111-111111111111', 'ru', 'Чему равно 24 + 13?'),
  ('11111111-1111-4111-8111-111111111112', 'uz', '50 − 18 nechaga teng?'),
  ('11111111-1111-4111-8111-111111111112', 'kaa', '50 − 18 qansha?'),
  ('11111111-1111-4111-8111-111111111112', 'ru', 'Чему равно 50 − 18?'),
  ('11111111-1111-4111-8111-111111111113', 'uz', '6 × 7 nechaga teng?'),
  ('11111111-1111-4111-8111-111111111113', 'kaa', '6 × 7 qansha?'),
  ('11111111-1111-4111-8111-111111111113', 'ru', 'Чему равно 6 × 7?')
ON CONFLICT ("question_id", "language") DO NOTHING;

INSERT INTO "practice_choices" ("id", "question_id", "sort_order", "is_correct")
VALUES
  ('11111111-1111-4111-8111-111111111211', '11111111-1111-4111-8111-111111111111', 1, true),
  ('11111111-1111-4111-8111-111111111212', '11111111-1111-4111-8111-111111111111', 2, false),
  ('11111111-1111-4111-8111-111111111213', '11111111-1111-4111-8111-111111111111', 3, false),
  ('11111111-1111-4111-8111-111111111214', '11111111-1111-4111-8111-111111111111', 4, false),
  ('11111111-1111-4111-8111-111111111221', '11111111-1111-4111-8111-111111111112', 1, false),
  ('11111111-1111-4111-8111-111111111222', '11111111-1111-4111-8111-111111111112', 2, true),
  ('11111111-1111-4111-8111-111111111223', '11111111-1111-4111-8111-111111111112', 3, false),
  ('11111111-1111-4111-8111-111111111224', '11111111-1111-4111-8111-111111111112', 4, false),
  ('11111111-1111-4111-8111-111111111231', '11111111-1111-4111-8111-111111111113', 1, true),
  ('11111111-1111-4111-8111-111111111232', '11111111-1111-4111-8111-111111111113', 2, false),
  ('11111111-1111-4111-8111-111111111233', '11111111-1111-4111-8111-111111111113', 3, false),
  ('11111111-1111-4111-8111-111111111234', '11111111-1111-4111-8111-111111111113', 4, false)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "practice_choice_translations" ("choice_id", "language", "text")
SELECT c."id", l."language", c."label"
FROM (VALUES
  ('11111111-1111-4111-8111-111111111211'::uuid, '37'),
  ('11111111-1111-4111-8111-111111111212'::uuid, '36'),
  ('11111111-1111-4111-8111-111111111213'::uuid, '47'),
  ('11111111-1111-4111-8111-111111111214'::uuid, '27'),
  ('11111111-1111-4111-8111-111111111221'::uuid, '42'),
  ('11111111-1111-4111-8111-111111111222'::uuid, '32'),
  ('11111111-1111-4111-8111-111111111223'::uuid, '28'),
  ('11111111-1111-4111-8111-111111111224'::uuid, '38'),
  ('11111111-1111-4111-8111-111111111231'::uuid, '42'),
  ('11111111-1111-4111-8111-111111111232'::uuid, '36'),
  ('11111111-1111-4111-8111-111111111233'::uuid, '48'),
  ('11111111-1111-4111-8111-111111111234'::uuid, '40')
) AS c("id", "label")
CROSS JOIN (VALUES ('kaa'::"language_code"), ('uz'::"language_code"), ('ru'::"language_code")) AS l("language")
ON CONFLICT ("choice_id", "language") DO NOTHING;

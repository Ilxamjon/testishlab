ALTER TABLE "parents" ALTER COLUMN "phone_number" DROP NOT NULL;

CREATE TABLE "telegram_accounts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "parent_id" uuid NOT NULL REFERENCES "parents"("id"),
  "telegram_user_id" varchar(32) NOT NULL,
  "username" varchar(64),
  "first_name" varchar(256) NOT NULL,
  "last_name" varchar(256),
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX "telegram_accounts_parent_uidx" ON "telegram_accounts" USING btree ("parent_id");
CREATE UNIQUE INDEX "telegram_accounts_user_id_uidx" ON "telegram_accounts" USING btree ("telegram_user_id");

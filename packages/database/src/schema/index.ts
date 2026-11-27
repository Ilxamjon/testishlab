import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from "drizzle-orm/pg-core";

export const languageEnum = pgEnum("language_code", ["kaa", "uz", "ru"]);
export const parentStatusEnum = pgEnum("parent_status", ["active", "blocked"]);
export const studentStatusEnum = pgEnum("student_status", ["active", "inactive"]);
export const otpPurposeEnum = pgEnum("otp_purpose", ["login", "phone_change"]);
export const consentTypeEnum = pgEnum("consent_type", ["terms_of_service", "privacy_policy", "child_data_processing"]);

export const grades = pgTable("grades", {
  id: serial("id").primaryKey(),
  number: integer("number").notNull().unique(),
  title: varchar("title", { length: 40 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const gradeSubjects = pgTable("grade_subjects", {
  id: uuid("id").defaultRandom().primaryKey(),
  gradeId: integer("grade_id").notNull().references(() => grades.id),
  subjectId: integer("subject_id").notNull().references(() => subjects.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  uniqueIndex("grade_subjects_grade_subject_uidx").on(table.gradeId, table.subjectId)
]);

export const parents = pgTable("parents", {
  id: uuid("id").defaultRandom().primaryKey(),
  phoneNumber: varchar("phone_number", { length: 20 }),
  preferredLanguage: languageEnum("preferred_language").notNull().default("uz"),
  status: parentStatusEnum("status").notNull().default("active"),
  phoneVerifiedAt: timestamp("phone_verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  uniqueIndex("parents_phone_number_uidx").on(table.phoneNumber),
  index("parents_status_idx").on(table.status)
]);

export const students = pgTable("students", {
  id: uuid("id").defaultRandom().primaryKey(),
  parentId: uuid("parent_id").notNull().references(() => parents.id),
  fullName: varchar("full_name", { length: 120 }).notNull(),
  gradeId: integer("grade_id").notNull().references(() => grades.id),
  preferredLanguage: languageEnum("preferred_language").notNull().default("uz"),
  status: studentStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("students_parent_id_idx").on(table.parentId),
  index("students_grade_id_idx").on(table.gradeId),
  index("students_status_idx").on(table.status)
]);

export const topics = pgTable("topics", {
  id: uuid("id").defaultRandom().primaryKey(),
  gradeSubjectId: uuid("grade_subject_id").notNull().references(() => gradeSubjects.id),
  parentTopicId: uuid("parent_topic_id"),
  slug: varchar("slug", { length: 100 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("topics_grade_subject_id_idx").on(table.gradeSubjectId),
  uniqueIndex("topics_grade_subject_slug_uidx").on(table.gradeSubjectId, table.slug)
]);

export const topicTranslations = pgTable("topic_translations", {
  id: uuid("id").defaultRandom().primaryKey(),
  topicId: uuid("topic_id").notNull().references(() => topics.id),
  language: languageEnum("language").notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  uniqueIndex("topic_translations_topic_language_uidx").on(table.topicId, table.language)
]);

export const otpVerifications = pgTable("otp_verifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  purpose: otpPurposeEnum("purpose").notNull().default("login"),
  codeHash: varchar("code_hash", { length: 255 }).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  consumedAt: timestamp("consumed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("otp_verifications_phone_purpose_idx").on(table.phoneNumber, table.purpose),
  index("otp_verifications_expires_at_idx").on(table.expiresAt)
]);

export const studentConsents = pgTable("student_consents", {
  id: uuid("id").defaultRandom().primaryKey(),
  parentId: uuid("parent_id").notNull().references(() => parents.id),
  studentId: uuid("student_id").references(() => students.id),
  consentType: consentTypeEnum("consent_type").notNull(),
  policyVersion: varchar("policy_version", { length: 40 }).notNull(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull().defaultNow(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({})
}, (table) => [
  index("student_consents_parent_id_idx").on(table.parentId),
  index("student_consents_student_id_idx").on(table.studentId),
  index("student_consents_type_idx").on(table.consentType)
]);


export const telegramAccounts = pgTable("telegram_accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  parentId: uuid("parent_id").notNull().references(() => parents.id),
  telegramUserId: varchar("telegram_user_id", { length: 32 }).notNull(),
  username: varchar("username", { length: 64 }),
  firstName: varchar("first_name", { length: 256 }).notNull(),
  lastName: varchar("last_name", { length: 256 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  uniqueIndex("telegram_accounts_parent_uidx").on(table.parentId),
  uniqueIndex("telegram_accounts_user_id_uidx").on(table.telegramUserId)
]);

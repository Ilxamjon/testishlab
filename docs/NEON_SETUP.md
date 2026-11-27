# Testishlab — Neon PostgreSQL

## Provisioned development database

- Neon project: `testishlab`
- Project ID: `shy-field-99837849`
- Region: `aws-eu-central-1` (Frankfurt)
- PostgreSQL: 17
- Default branch: `main`
- Branch ID: `br-divine-cherry-bg99jig8`
- Database: `testishlab`
- Database role: `testishlab_owner`

The initial Phase 1 schema migration has been applied and verified on the default branch. Drizzle's migration ledger was also initialized with the matching migration hash so subsequent `pnpm --filter @testishlab/database db:migrate` runs do not attempt to recreate the baseline schema.

## Local environment

Copy `.env.example` to `.env`. In the Neon Console, open this project and use **Connect**:

- Select the `testishlab` database and `testishlab_owner` role.
- Copy the pooled connection string into `DATABASE_URL` for API runtime.
- Copy the direct (non-pooled) connection string into `DATABASE_URL_DIRECT` for schema migrations.

Do not commit `.env`, connection strings, role passwords, or provider tokens. If credentials have been exposed, rotate the database role password in Neon.

## Apply later migrations

From the repository root:

```bash
pnpm install
pnpm --filter @testishlab/database db:generate
pnpm --filter @testishlab/database db:migrate
```

Use the direct connection for migrations. Review generated SQL before applying it to a shared branch. Do not run destructive migrations without an explicit backup and approval.

## Current Phase 1 seed data

- Grades: 3 and 4
- Subject: Mathematics
- Grade/subject assignments: grades 3 and 4 → mathematics

The database contains no real parent or student personal data yet.

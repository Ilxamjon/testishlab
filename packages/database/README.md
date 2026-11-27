# Testishlab database

Neon PostgreSQL with Drizzle ORM. Runtime connections use `DATABASE_URL` (pooled connection recommended). Schema migrations must use `DATABASE_URL_DIRECT` (direct, non-pooled connection).

## Commands

- `pnpm --filter @testishlab/database db:generate`: generate a migration from the Drizzle schema.
- `pnpm --filter @testishlab/database db:migrate`: apply committed migrations using the direct connection.
- `pnpm --filter @testishlab/database typecheck`: type-check the database package.

Never run migrations against production before reviewing the SQL and testing on a separate Neon branch. No migration is automatically applied by the application.

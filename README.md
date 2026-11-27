# Testishlab

Multilingual mathematics practice and olympiad platform for students in grades 3–4.

## Product scope (MVP)
- Telegram Bot + Telegram Mini App + Admin Panel
- Languages: Karakalpak (kaa), Uzbek (uz), Russian (ru)
- Initial subject: Mathematics
- Initial grades: 3 and 4
- Parent accounts with multiple child profiles
- Free practice tests; subscription and payment integrations in later phases

## Repository status
Phase 1 foundation is being implemented. Authentication delivery, live payments, and production deployment are intentionally not enabled yet.

## Requirements
- Node.js 22+
- pnpm 9+

## Getting started
```bash
corepack enable
pnpm install
pnpm dev
```

Copy `.env.example` to `.env` and fill only the values needed for the service you are running.

## Workspace
- `apps/api` — Fastify API
- `apps/bot` — Telegram bot
- `apps/miniapp` — Telegram Mini App
- `apps/admin` — Admin panel
- `apps/worker` — background worker entry point
- `packages/shared` — shared types and validation
- `packages/i18n` — translations
- `packages/database` — Drizzle schema and migrations
- `docs` — architecture and operational documentation

## Quality gates
Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` before considering a change complete.

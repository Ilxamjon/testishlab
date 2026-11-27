# Testishlab architecture — Phase 1

## Product
A multilingual mathematics practice platform for grades 3–4, with a Telegram bot, Telegram Mini App, and an administration panel. Supported interface languages: Karakalpak (kaa), Uzbek (uz), and Russian (ru).

## Workspace
- `apps/api`: Fastify HTTP API
- `apps/bot`: grammY Telegram bot
- `apps/miniapp`: planned Telegram Mini App (not implemented yet)
- `apps/admin`: planned admin interface (not implemented yet)
- `apps/worker`: background worker entry point
- `packages/shared`: shared schemas and types
- `packages/i18n`: translation dictionaries
- `packages/database`: planned PostgreSQL/Drizzle package

## Phase 1 boundaries
No real OTP delivery, production authentication, payment processing, olympiad cash prizes, or production deployment is enabled. Telegram Mini App identity must be verified server-side before authenticated features are introduced. Never expose answer keys to clients.

## Runtime
Node.js 22+, pnpm 9+. API default port: 4000. Bot startup is skipped unless TELEGRAM_BOT_TOKEN is configured.

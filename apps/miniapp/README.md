# Testishlab Telegram Mini App

A dependency-free, responsive Telegram Mini App shell for parent accounts.

## Local preview

```powershell
pnpm --filter @testishlab/miniapp dev
```

Open http://localhost:5173 to preview the interface. The preview mode does not authenticate or persist data.

## Telegram + API integration

The Mini App expects the Fastify API at http://localhost:4000 and uses:
- POST /api/v1/auth/telegram
- GET /api/v1/me
- PATCH /api/v1/me
- GET /api/v1/students
- POST /api/v1/students

Telegram authentication only works when opened as a Telegram Mini App over HTTPS. Configure a real HTTPS URL with BotFather and set MINI_APP_URL to that URL. Set a strong JWT_ACCESS_SECRET (at least 32 characters), TELEGRAM_BOT_TOKEN, DATABASE_URL, and run database migrations before testing real parent/student persistence.

For a deployed frontend hosted on a different origin, configure CORS_ORIGIN on the API to that exact HTTPS origin. Never put bot tokens or JWT secrets in frontend files.

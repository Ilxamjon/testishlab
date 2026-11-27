# Development

1. Install Node.js 22+ and pnpm 9+ (Corepack is recommended).
2. Copy `.env.example` to `.env`.
3. Run `pnpm install`.
4. Start the API and bot with `pnpm dev`.
5. Run quality checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.

The bot skips startup when TELEGRAM_BOT_TOKEN is absent. Do not commit production secrets.

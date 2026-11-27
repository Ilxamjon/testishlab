# Telegram Mini App authentication

The Mini App sends the raw `Telegram.WebApp.initData` value to
`POST /api/v1/auth/telegram` as JSON: `{ "initData": "..." }`.

The API validates Telegram's HMAC signature and auth date, creates or finds a
parent linked to the Telegram user ID, then returns a one-hour HS256 bearer
access token. The bot token remains server-side only.

Telegram accounts are stored separately from parent records. Parent phone
numbers are nullable; a Telegram login does not claim that a phone number was
verified. A phone contact flow can be added later with explicit user action.

Apply migration `0001_telegram_parent_auth.sql` before enabling the endpoint.
Set `TELEGRAM_BOT_TOKEN` and a random `JWT_ACCESS_SECRET` of at least 32
characters in the server environment. Do not commit secrets.

This implementation does not yet provide refresh tokens, logout/revocation,
phone contact linking, or the Mini App client login UI. Access tokens expire
after one hour and must be obtained again through Telegram.

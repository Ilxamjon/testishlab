# Telegram Mini App authentication

## Security contract

The Mini App must send the raw `Telegram.WebApp.initData` string to the API.
Do not send `initDataUnsafe` as proof of identity and do not trust a Telegram
user object supplied separately by the browser.

The API validator uses Telegram's Web Apps HMAC-SHA-256 verification scheme:
the secret key is HMAC-SHA-256(`WebAppData`, bot token), and the data-check
string is the sorted set of all init-data fields except `hash`.

The current validator rejects:
- missing, duplicate, malformed, or mismatched hashes;
- duplicate query keys;
- invalid user JSON or user identifiers;
- data older than 24 hours;
- timestamps more than 60 seconds in the future;
- payloads larger than 16 KiB.

## Current implementation boundary

`apps/api/src/auth/telegram-init-data.ts` implements signature and freshness
verification and has unit tests. It is a security primitive, not yet a complete
login flow: persistent Telegram-to-parent account linking, session issuance,
logout/revocation, and Mini App client integration remain separate tasks.

Telegram user ID is not a verified phone number. If a phone number is later
needed, request the contact explicitly in the Telegram bot and record that
consent separately. Do not treat Telegram profile data as phone verification.

## Configuration

Keep `TELEGRAM_BOT_TOKEN` only in the server environment. Never expose it to
the Mini App, commit it, or include it in client bundles.

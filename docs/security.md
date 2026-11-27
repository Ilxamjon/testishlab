# Security baseline

- Never commit secrets; use environment variables and deployment secret storage.
- Telegram Mini App initData must be verified on the server before trusting Telegram identity.
- Parent-to-student ownership must be checked on every protected request.
- OTP values must be stored hashed, never as plaintext.
- Payment webhooks must be authenticated, amount-checked, and idempotent before subscription activation.
- Correct answers and grading keys must never be returned in public test payloads.
- Paid competitions with cash prizes remain disabled until legal and payment-provider review is complete.

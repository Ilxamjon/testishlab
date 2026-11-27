# Parent and Student API (Phase 4)

Base path: `/api/v1`.

## Authentication contract

Protected routes require `Authorization: Bearer <access-token>`. The API verifies HS256 JWTs using `JWT_ACCESS_SECRET` (minimum 32 characters). Required claims:

- `sub`: parent UUID
- `iss`: `testishlab-api`
- `aud`: `testishlab-miniapp`
- `iat`: issued-at Unix timestamp
- `exp`: expiration Unix timestamp

The API rejects missing, expired, malformed, incorrectly signed, or wrong-audience tokens. It also checks that the parent exists and is active on every protected request. The OTP delivery and token-issuing flow is intentionally not implemented in this phase; protected endpoints return 503 if the access-token secret is not configured.

## Public education catalog

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/grades` | Active grades |
| GET | `/api/v1/subjects` | Active subjects |
| GET | `/api/v1/subjects?grade=3` | Subjects assigned to a grade |

## Parent account

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/me` | Current parent profile |
| PATCH | `/api/v1/me` | Update preferred language |

PATCH body: `{"language":"kaa" | "uz" | "ru"}`.

## Child profiles

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/students` | Current parent's active children |
| POST | `/api/v1/students` | Create a child profile |
| PATCH | `/api/v1/students/:studentId` | Update an owned child profile |
| DELETE | `/api/v1/students/:studentId` | Deactivate an owned child profile (soft delete) |

Create/update body:

```json
{
  "fullName": "Ali Valiyev",
  "grade": 3,
  "language": "kaa"
}
```

Only grades 3 and 4 and languages `kaa`, `uz`, `ru` are accepted. Student writes always use the parent ID from the verified token; clients cannot submit or override `parentId`. Updates and deactivation include both student ID and authenticated parent ID in the database predicate to prevent cross-parent access. Deactivation preserves records and history.

## Response format

Success: `{"success":true,"data":...}`.

Error: `{"success":false,"error":{"code":"...","message":"..."}}`.

Validation errors use HTTP 422, unauthenticated requests 401, blocked parents 403, missing owned records 404, and unconfigured auth 503.

## Not included yet

- SMS OTP delivery and verification
- Access/refresh token issuance and refresh rotation
- Parent registration / account creation
- Telegram Mini App initData linking

These are part of the dedicated authentication phase. Do not use a manually generated JWT in production.

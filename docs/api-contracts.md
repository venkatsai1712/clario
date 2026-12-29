# Account and health endpoints

All paths start with /api/v1. Use JSON except for 204. Public user fields are id (string) and email. Auth inputs are email and password strings. Normalize email by trimming and lowercasing. Preserve password whitespace. For registration require 15–128 characters.

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| GET | /health | 200 `{"success":true,"message":"Clario API is running"}` | — |
| POST | /auth/register | 201 `{"success":true,"user":{"id":"…","email":"a@example.test"}}` | 400 VALIDATION_ERROR, 409 EMAIL_TAKEN |
| POST | /auth/login | 200 same user envelope and a session cookie | 400 VALIDATION_ERROR, 401 INVALID_CREDENTIALS |
| GET | /users/me | 200 same user envelope | 401 UNAUTHENTICATED |
| POST | /auth/logout | 204 empty | 401 UNAUTHENTICATED |

Failure example — `{"success":false,"error":{"code":"NOT_FOUND","message":"Route not found"}}`. Use 400 INVALID_JSON for broken JSON, 404 NOT_FOUND for missing routes, 500 INTERNAL_ERROR for unexpected failures. Return a safe message. Never return raw exception details.

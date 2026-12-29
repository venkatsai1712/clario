# Clario HTTP reference

[Design index](design/README.md) · [Copyable JSON examples](examples/http.json) · [Workflow diagrams](design/flows.md)

These are target responses. Examples are independent. They reuse the same ids to show relationships. Substitute ids returned by your own database. In the JSON file null body means send no body at all. Every route below starts with `/api/v1`. Numbered headings are GitHub issues.

## Calling conventions

- Send JSON with Content-Type application/json. Use the session cookie issued by login. Except for health, registration and login, require an active Clario session. The OAuth callback additionally requires valid single-use state. Enforce same-origin checks on mutations. The React client uses relative URLs.
- Validate all public ids as 24 hexadecimal characters. Reject invalid input with 400. Missing or foreign records give 404. Never take ownerId, provider source or approval status from user input.
- Trim and lowercase email. Preserve password whitespace. Registration accepts 15–128 characters. Configure HttpOnly and SameSite=Lax on clario.sid. Secure is required over HTTPS. Never return the password hash, Google credentials or raw exceptions.
- The JSON examples below use the complete success envelope, including success:true. Short examples in sprint notes may omit that common field. A 204 response has no body. A 302 here is a browser redirect.

## Failures

| HTTP | Example body | Next step |
|---|---|---|
| 400 | `{"success":false,"error":{"code":"INVALID_JSON","message":"Malformed JSON"}}` | Correct the submitted JSON |
| 400 | `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid input"}}` | Check fields and formats |
| 401 | `{"success":false,"error":{"code":"UNAUTHENTICATED","message":"Sign in required"}}` | Clear private UI state |
| 403 | `{"success":false,"error":{"code":"ORIGIN_DENIED","message":"Origin not allowed"}}` | Use the configured app origin |
| 404 | `{"success":false,"error":{"code":"NOT_FOUND","message":"Route not found"}}` | Check route or owned record |
| 409 | `{"success":false,"error":{"code":"REVIEW_CHANGED","message":"Review changed"}}` | Reload choices |
| 429 | `{"success":false,"error":{"code":"RATE_LIMITED","message":"Try again later"}}` | Read Retry-After in seconds |
| 500 | `{"success":false,"error":{"code":"INTERNAL_ERROR","message":"Request failed"}}` | Trace the request id |
| 503 | `{"success":false,"error":{"code":"PROVIDER_UNAVAILABLE","message":"Provider unavailable"}}` | Allow a bounded retry |

## Endpoints

### #1 · GET /health

Send no request body.

200

```json
{"success":true,"message":"Clario API is running"}
```

Process liveness only. No database request.

### #4 · POST /auth/register

Request

```json
{"email":"learner@example.test","password":"synthetic-example-only"}
```

201

```json
{"success":true,"user":{"id":"64b100000000000000000001","email":"learner@example.test"}}
```

400 VALIDATION_ERROR or 409 EMAIL_TAKEN. No login side effect.

### #4 · POST /auth/login

Request

```json
{"email":"learner@example.test","password":"synthetic-example-only"}
```

200

```json
{"success":true,"user":{"id":"64b100000000000000000001","email":"learner@example.test"}}
```

401 INVALID_CREDENTIALS. Regenerate session and set clario.sid.

### #5 · GET /users/me

Send no request body.

200

```json
{"success":true,"user":{"id":"64b100000000000000000001","email":"learner@example.test"}}
```

401 UNAUTHENTICATED for stale or absent session.

### #5 · POST /auth/logout

Send no request body.

204 with no response body.

Destroy session, expire cookie and stop polls. 401 if anonymous.

### #6 · POST /obligations

Request

```json
{"issuer":"Demo Power","reference":"B17","amountPaise":145000,"currency":"INR","dueDate":"2027-01-10"}
```

201

```json
{"success":true,"obligation":{"id":"64b200000000000000000017","issuer":"Demo Power","reference":"B17","amountPaise":145000,"currency":"INR","dueDate":"2027-01-10","status":"pending","completedAt":null,"completionSource":null}}
```

400 for unexpected fields. The server assigns ownership and status.

### #7 · GET /obligations?status=pending&page=1&limit=20

Send no request body.

200

```json
{"success":true,"items":[{"id":"64b200000000000000000017","issuer":"Demo Power","reference":"B17","amountPaise":145000,"currency":"INR","dueDate":"2027-01-10","status":"pending","completedAt":null,"completionSource":null}],"page":1,"limit":20,"total":1}
```

Optional status pending or completed. Limit 1–50. Invalid page or limit returns 400.

### #8 · PATCH /obligations/:id

Request

```json
{"status":"completed"}
```

200

```json
{"success":true,"obligation":{"id":"64b200000000000000000017","issuer":"Demo Power","reference":"B17","amountPaise":145000,"currency":"INR","dueDate":"2027-01-10","status":"completed","completedAt":"2027-01-09T04:00:00.000Z","completionSource":"manual"}}
```

On replay preserve the timestamp. 404 for a foreign bill.

### #9 · POST /emails

Request

```json
{"externalId":"e1","text":"Demo Power bill B17 for INR 1450 due 2027-01-10."}
```

201

```json
{"success":true,"email":{"id":"64b300000000000000000001","externalId":"e1","state":"received"}}
```

200 on identical replay, 409 EMAIL_CONFLICT for edited content with the same owned source id.

### #15 · POST /emails/:id/process

Send no request body.

200

```json
{"success":true,"email":{"id":"64b300000000000000000001","externalId":"e1","state":"processed","reason":null,"obligationId":"64b200000000000000000017"}}
```

Use the email id. Completed replays return the saved result. 409 JOB_BUSY if claimed. 503 PROVIDER_UNAVAILABLE after a transient failure.

### #19 · GET /reminders

Send no request body.

200

```json
{"success":true,"items":[{"id":"64b400000000000000000001","obligationId":"64b200000000000000000017","localDate":"2027-01-09","category":"tomorrow"}]}
```

Only active reminders for today and owned pending bills. No matches gives items [].

### #20 · GET /reviews

Send no request body.

200

```json
{"success":true,"items":[{"eventId":"64b300000000000000000002","excerpt":"Demo Power received INR 1450 for bill B17.","reason":"EXACT_MATCH","candidates":[{"id":"64b200000000000000000017","issuer":"Demo Power","reference":"B17","amountPaise":145000,"currency":"INR","dueDate":"2027-01-10"}],"canConfirm":true}]}
```

Use reason AMOUNT_MISMATCH and canConfirm false for a short payment. UI shows escaped plain text.

### #20 · POST /reviews/:eventId/resolve

Request

```json
{"decision":"confirm","billId":"64b200000000000000000017"}
```

200

```json
{"success":true,"state":"processed","obligationId":"64b200000000000000000017"}
```

Only current eligible selections. 400 INVALID_CHOICE, 404 for foreign records, 409 REVIEW_CHANGED on stale data.

### #20 · POST /reviews/:eventId/resolve

Request

```json
{"decision":"dismiss"}
```

200

```json
{"success":true,"state":"dismissed","obligationId":null}
```

Independent alternative to confirm. No billId permitted. Replay returns the same decision.

### #20 · GET /obligations/:id/activities

Send no request body.

200

```json
{"success":true,"items":[{"source":"review","reason":"OWNER_CONFIRMED","from":"pending","to":"completed","createdAt":"2027-01-09T04:00:00.000Z"}]}
```

Newest first. 404 before accessing a foreign bill.

### #25 · POST /gmail/connect

Send no request body.

200

```json
{"success":true,"authorizationUrl":"https://accounts.google.com/o/oauth2/v2/auth?REDACTED"}
```

Server builds the URL. Never reuse this illustrative URL. 503 GMAIL_DISABLED in offline mode.

### #25 · GET /gmail/callback?code=EXAMPLE&state=EXAMPLE

Send no request body.

302 with no response body.

Browser navigation only. Location / on success or handled refusal, 400 INVALID_STATE if invalid. Never log query values.

### #25 · GET /gmail/status

Send no request body.

200

```json
{"success":true,"connected":true,"lastSyncAt":"2027-01-09T04:00:00.000Z","queued":1,"failed":0,"reason":null}
```

When disconnected return connected false and a safe reason, never the client object.

### #25 · POST /gmail/disconnect

Send no request body.

204 with no response body.

Repeating is safe. Stop timers and remove stored connection.

### #26 · POST /gmail/sync

Send no request body.

200

```json
{"success":true,"newCount":2,"duplicates":1,"skipped":1,"hasMore":false}
```

409 NOT_CONNECTED or LABEL_MISSING. 429 for excessive clicks. Sync does not wait for extraction.

### #27 · POST /emails/:id/retry

Send no request body.

202

```json
{"success":true,"emailId":"64b300000000000000000001","workState":"queued"}
```

Reset only a failed owned event. Otherwise 409 NOT_RETRYABLE.

### #29 · GET /obligations/:id/history

Send no request body.

200

```json
{"success":true,"items":[{"id":"64b200000000000000000016","reference":"B16","dueDate":"2026-12-10","amountPaise":130000,"currency":"INR"}],"deltaPaise":15000}
```

For no earlier exact bill return deltaPaise null. Use integer arithmetic.

### #29 · POST /obligations/:id/explanation

Send no request body.

200

```json
{"success":true,"mode":"generated","current":"B17","previous":"B16","deltaPaise":15000,"direction":"higher","sources":[{"key":"S1","reference":"B16","amountPaise":130000}]}
```

Modes generated, exact-only or insufficient-history. A fallback must be labelled. Reject unsupported citations.

### #30 · POST /reviews/:eventId/recheck

Send no request body.

200

```json
{"success":true,"review":{"eventId":"64b300000000000000000002","excerpt":"Demo Power received INR 1450 for bill B17.","reason":"EXACT_MATCH","candidates":[{"id":"64b200000000000000000017","issuer":"Demo Power","reference":"B17","amountPaise":145000,"currency":"INR","dueDate":"2027-01-10"}],"canConfirm":true}}
```

Return recomputed choices, even if empty. No payment mutation. 409 REVIEW_CHANGED when resolved.

### #31 · GET /emails/failed

Send no request body.

200

```json
{"success":true,"items":[{"eventId":"64b300000000000000000001","attempts":4,"errorCode":"PROVIDER_TIMEOUT"}]}
```

Only current owner's exhausted jobs. Never expose raw errors.

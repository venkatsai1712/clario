# Operation and interview evidence

[Design index](README.md) · [#31](https://github.com/venkatsai1712/clario/issues/31) · [#32](https://github.com/venkatsai1712/clario/issues/32) · [#33](https://github.com/venkatsai1712/clario/issues/33)

## 31. Protect the running app

Use one Express process with one scheduler. In middleware/limits.js apply express-rate-limit to login (10 attempts per IP per 15 minutes), manual sync (3 per owner per minute), explanation generation and retries (5 each per owner per minute). These are initial demo values. A blocked request returns 429 RATE_LIMITED with Retry-After before a provider is called. The in-memory limits reset on restart and do not coordinate multiple servers.

Use one random request id per HTTP request and a separate correlation id per imported job. Log an allowlist of fields, for example `{"job":"j7","stage":"extract","attempt":2,"durationMs":910,"result":"TIMEOUT"}`. Never log raw errors, query strings, prompts, tokens, credentials, addresses or message bodies.

| Status | What the user sees | Action |
| --- | --- | --- |
| Disconnected or expired | Inbox disconnected | Connect again |
| Connected, pending jobs | Last sync time and count | Wait or refresh |
| Retry exhausted | Processing failed for one item | Retry this item |
| Uncertain result | Evidence and reason | Open review |
| Missing label | Create ClarioDemo in the test inbox | Sync again |

Use an authenticated, owner-scoped GET /api/v1/emails/failed returning only event id, attempt count and safe error code for recovery. Keep the public health route unchanged.

## 32. Local release

Use a root Dockerfile with a Node 24 build stage for client and a Node 24 runtime stage with server production dependencies and client/dist. Install from lockfiles. Exclude all .env files, .git, logs and node_modules from build context. Serve the API and static UI on one port. Use a non-root runtime user. No OAuth secrets or live provider credentials in CI.

Compose needs two services. Keep app on 127.0.0.1:3000, mongo internal at mongodb://mongo:27017/clario_dev and data in a named volume. Pass a local session secret at runtime. Default GMAIL_ENABLED=false and AI_PROVIDER=fake. Use a Mongo readiness check before starting the app. Keep direct npm development working.

Run from the root once implemented. Never remove the volume during this drill.

```sh
docker compose up --build -d
curl -i http://localhost:3000/api/v1/health
docker compose restart app
docker compose logs --tail=30 app
docker compose down
```

A normal restart is a smoke test. For the failure drill use an integration test that stops after bill insertion, advances a fake clock past the lease, starts a new runner against the same database and asserts one bill and a repaired event. Stop polling and release connection handles on shutdown. Test with a real disposable MongoDB and mocked external transports. CI runs server npm ci and npm test plus client npm ci and npm run build.

## 33. Interview demo

Prepare two independent runs. The offline run is reproducible without a Google account. The connected run uses a dedicated tester and real provider. Record actual dates and times. Preload B16 and mark it paid manually. Use a fresh account for each run.

| Time | Demonstration | Evidence |
| --- | --- | --- |
| 0:00 | Show connection status. Label B17 or use Sync now. | One received event and one verified bill |
| 0:35 | Repeat sync. Open History. | Same bill id and ₹150 increase with B16 cited |
| 1:10 | Run the reminder check at a controlled demo clock. Show the short receipt. | One reminder and a disabled confirmation |
| 1:50 | Import the matching receipt. Confirm once. | Completed status, no active reminder, one history row |
| 2:35 | Refresh, sign out and explain a failure. | Persistent state, session isolation and recovery evidence |

Allow extra time for live calls. Use the injected test clock for date-specific checks and identify it clearly. Never change the machine’s clock. Reminders for older dates will be overdue. Rehearse the restart separately.

In docs/evaluation.md report observed counts and limitations. Include a redacted timeline of one retry, one extraction error and how it was caught. Show a fake-only run as offline. Keep connected status pending until OAuth, actual model results and history generation have all been verified. Do not claim public deployment or external payment verification.

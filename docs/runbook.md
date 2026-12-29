# Troubleshooting Clario

[Setup](setup.md) · [Sequences](design/flows.md) · [Release drill](design/08-reliability.md)

Start with the first failed check. Reproduce with one invented account and one input. Record the issue number, expected result, actual HTTP status, public error code and test name. Keep credentials, message text and OAuth callback queries out of screenshots and logs.

## Local startup

| Symptom | Check first | Fix and verify |
|---|---|---|
| npm cannot find package.json | Confirm terminal location | Work in server for backend scripts or client after #21. Run npm run to list scripts. |
| npm ci reports no lockfile | Fresh clone before #1 | Run npm install in server and commit its lockfile. After that use npm ci. Do not delete the lock to bypass dependency drift. |
| Cannot use import or unsupported flag | node --version and server/package.json | Use Node 24 and the existing module setting. Restart the terminal. |
| npm run dev exits immediately | Is src/server.js still a placeholder? | Implement #1. Starting app.js alone should not bind a port. |
| EADDRINUSE | Another dev process is listening | Stop your own duplicate instance or change PORT and update the Vite target. Test the chosen port. |
| Health test passes but curl fails | Supertest imports without a running server | Start npm run dev. Check startup errors and the full /api/v1/health path. |
| MongoServerSelectionError | Is Mongo running and reachable? | Check docker ps or local service and the URI host. Use mongo inside Compose, 127.0.0.1 on the host. Check Atlas access and credentials separately. Never print the URI. |
| Vitest never exits | Importing server.js, timers or unclosed database | Import createApp. Start no jobs in tests, close owned connections in afterAll and restore fake timers. |
| E11000 on second manual bill | Inspect source and receipt unique index definitions | Omit absent ids. Use partial ObjectId filters. Wait for model.init in tests. Do not clear the database. |

## Requests, sessions and UI

| Symptom | How to isolate | Recovery |
|---|---|---|
| 404 on all endpoints | Compare GET /api/v1/health with the mounted router | Remove double /api/v1 prefixes. Keep JSON fallback after real routes. |
| HTML returned instead of JSON | Check Vite proxy and response type | Use relative paths and keep static fallback away from unknown /api paths. |
| Login worked but /me is 401 | Confirm cookie presence without copying its value | Use one hostname. Save the regenerated session before responding. Use a persistent test agent. |
| Two users see the same list | Run the owner-isolation test immediately | Stop the demo. Check every query, count and history lookup for ownerId. Clear cached UI state on logout. |
| Unexpected 400 on JSON | Inspect Content-Type and accepted keys | Send only the documented body. Do not supply owner, status or source. |
| 204 triggers a parsing error | Check response status before reading body | Return null on logout or disconnect. Verify no retry occurs. |
| Two bills after one message | Compare owner, source, externalId and sourceEventId | Assert unique indexes exist. Replay #10 and #15 in parallel. Never use the displayed bill reference as a provider message id. |
| Date off by one day | Compare calendar text and UTC conversion | Keep YYYY-MM-DD as calendar text. Check 18:29:59Z and 18:30:00Z with the injected Asia/Kolkata clock. |
| Review returns 409 | Another tab resolved or changed it | Reload decisions and current bill status. Never retry a different selection automatically. |

## External services and jobs

| Symptom | Check | Safe recovery |
|---|---|---|
| redirect_uri_mismatch | Compare protocol, host, port, callback path and trailing slash | Register exactly the URI in [setup](setup.md). Restart with the same environment. |
| Google denies access | Verify test audience and Gmail API project | Add only the dedicated tester and use the same project’s Web client. Do not bypass warnings. |
| INVALID_STATE | Old tab, session change, expired state or replay | Start a fresh connection from the signed-in dashboard. Never disable the state check. |
| Sync imports nothing | Check connected state, ClarioDemo label, accepted MIME and counts | Apply the exact label to a fresh plain-text approved message. Skip signatures and quotes. Never widen mailbox access on failure. |
| Reconnect after restart | OAuth client was memory-only | Reconnect for new mail. Previously queued work should resume independently. |
| Provider rejected the key or model | Check selected project, enabled API, model capability and variable names | Confirm server-only configuration. Return to fake mode while debugging. Never paste a key into an issue. |
| Provider 429 | Distinguish local rate limit from upstream quota | Honor Retry-After. Stop at four job attempts. Check budget and quota before a manual retry. |
| Invalid AI candidate | Compare evidence against the synthetic fixture | Keep it in review. Add a failing regression case before changing the prompt. Never invent missing data. |
| Job remains running | Compare leaseUntil, claimId and controlled clock | Advance past lease in a test and claim once. Reuse the source link if the bill was already created. |
| Retrieval shows unrelated data | Check owner filter before scoring and model version in cache | Stop generation, isolate caches and use exact-only history until the isolation test passes. |
| CI passes locally only | Compare Node version, lockfiles, case-sensitive imports and Mongo readiness | Reproduce from a clean directory with npm ci. Keep real providers disabled. |

## Recovery drill

Run the real lifecycle test after #23 with `npm test -- tests/integration/lifecycle.test.js` from server. Run it again after #32 with a deterministic crash after inserting B17 but before marking the email done. Advance the clock by 61 seconds. One new claim must recover the original id. Verify a single bill, a single reminder and a single history entry after approval. Record the failing stage and result in your PR. Do not remove volumes to make the test pass.

If credentials are exposed, stop the demo, revoke the affected credential at its provider, replace the local value, invalidate affected sessions and inspect where it was shared. Removing a secret from a file alone cannot revoke it.

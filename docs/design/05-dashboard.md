# Dashboard and release

> For interactive use follow [the receipt approval rules](07-intelligence.md). Automatic completion below is limited to isolated test fixtures. Confirm an exact match before expecting a completed bill in the dashboard.

[Guide index](README.md) · [Open the layout at full size](dashboard.svg)

## 21. One page, two views

[See all six screen layouts and UI states](screens.md).

![Dashboard layout with pending bills and a receipt requiring review](dashboard.svg)

The drawing shows synthetic data on 9 January 2027. Build the two views below with React and plain CSS. Keep navigation in component state. No separate router, global state library or design system is needed.

From client run `npm init -y`, `npm install react react-dom` and `npm install -D vite @vitejs/plugin-react`. Set type to module. Set scripts dev to vite and build to vite build. Create index.html with a root div and module entry /src/main.jsx. In vite.config.js use the React plugin and proxy /api to http://localhost:3000. Keep the existing src folders.

| File under client/src | Owns |
| --- | --- |
| main.jsx | Mount App into root. Import styles.css. |
| services/api.js | request(path,options) prefixes /api/v1, uses cookies and JSON, handles 204 without parsing and exposes error.code. |
| App.jsx | Check GET /users/me once. Show loading, then AuthPage or Dashboard. Clear all account state on logout or an expired session. |
| pages/AuthPage.jsx | Email and password, Sign in and Create account modes. POST /auth/register then show sign-in. POST /auth/login then open dashboard. Keep passwords out of storage. |
| pages/Dashboard.jsx | Load bills, reminders and reviews after login. Own status filter, page, error, loading and pending action. Show retry on error. |
| components/BillList.jsx | Pending and completed tabs, due date, reference, issuer, formatted INR and Mark paid. PATCH the owned bill. Open history using GET /obligations/:id/activities. |
| components/ImportSample.jsx | Select one synthetic message. POST /emails, then POST /emails/:id/process with the returned id. Retry the same id after timeout. |
| components/ReviewPanel.jsx | Render source as text. Show reason and radio choices from GET /reviews. Enable Confirm only after an eligible selection. Dismiss sends no bill id. |

Use a small local client/src/samples.json containing only externalId and text copied from the [fixture](../../server/tests/fixtures/extraction.json). Never send expected output. After mutations reload the three lists. Show “No pending bills” only after a successful empty response. On 409 refresh the queue and explain the change. Disable only the submitting action while awaiting its response.

Use a centered 1080px container, 24px gap and two columns (2 to 1). Below 760px stack review above bills. Use system fonts, text labels on status chips and visible focus styles. Format amountPaise divided by 100 with Intl.NumberFormat for en-IN. Treat a due date as calendar text.

## 22. Evaluate

Use the 20 evaluation records in [the labelled file](../../datasets/evaluation-data.json), five per label. Hold back the 8 reserve records. Follow the [evaluation protocol](../evaluation.md). Do not reuse e1–e5 in measured results. One example of the row format follows. For a positive receipt supply an initial pending bill in the test setup.

```json
{"id":"case-01","text":"Lake Gas bill G9 for INR 80 due 2027-04-02.","expected":{"label":"bill","reference":"G9","issuer":"Lake Gas","amountPaise":8000,"currency":"INR","dueDate":"2027-04-02","mayComplete":false}}
```

In server/src/ai/evaluation/score.js compare expected and predicted rows by id. In run.js keep expected values outside provider input. Use a separate npm script eval:ai. Default to testing the scorer offline. Enable real measurement explicitly only with a configured provider. No automatic live calls in CI.

| Measure | Calculation |
| --- | --- |
| Precision per label | Correct predictions of this label / all predictions of this label |
| Recall per label | Correct predictions of this label / all expected examples of this label |
| Field accuracy | Exact normalized matches / all labelled values for that field. Missing predictions are misses. |
| Unsafe completion | Count closed bills where mayComplete was false / all forbidden cases |

Zero denominator → N/A. With 3 true positives, 1 false positive and 2 false negatives expect 75% precision and 60% recall. Record failed calls, prompt version, model, date, counts and two errors in docs/evaluation.md. Keep fixture checks and measured accuracy separate.

## 23. Integration test

Use server/tests/integration/lifecycle.test.js, the normal app factory and a fake provider. Inject a clock fixed at 2027-01-09T04:00:00Z. Use clario_test only. Create a fresh owner, then follow these checkpoints.

| Action | Expected database state |
| --- | --- |
| Import e1 twice then process | One email and one pending bill |
| Run reminders twice | One active reminder |
| Process e4 | Review for amount mismatch, bill still open |
| Process e2 twice, then approve and replay the same decision | One completed bill, zero active reminders, one completion activity |
| Another user requests history or update | 404, no extra writes |

Close connections and clear only test records. Run npm ci and npm test from server twice. Check the existing GitHub Actions backend job. Run npm run build separately from client.

## 24. Demo

Use a clean directory and fresh synthetic account. Start MongoDB, configure server/.env from the example, install both lockfiles using npm ci and build client. To serve one origin, register express.static for client/dist after the API routes and before the missing-route handler. Keep unknown API paths as JSON errors. This single page needs no catch-all router.

Show e1, repeat e1, process e4, show the mismatch, then import e2 and confirm the exact match. Explain the difference between a proposed amount and verified evidence. Show history and log out. Verify a refresh cannot restore the account. For a local demo state the address and limitations in docs/demo.md. Public hosting is optional. Before any deployment check HTTPS cookie settings, secrets, isolated demo data, and access controls. Never claim a live deployment or real evaluation without testing it.

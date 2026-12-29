# Dashboard, evaluation and release

[Implementation guide](../docs/design/05-dashboard.md)

Start after CLA-020. Use the existing React client directory and synthetic fixtures. Keep the demo narrow.

## CLA-021 · Show what needs attention

Review React state, forms and fetch.

Set up Vite in client. Start with login and a due-date list. In a second sitting add a sample email import and review panel with evidence, confirm and dismiss. Use a same-origin API proxy.

- [ ] Show empty, loading and error states. Import e1 then e2 and verify B17 moves from pending to completed after refresh.

## CLA-022 · Measure extraction quality

Review labelled examples, precision, recall and field accuracy.

Freeze a held-out set of synthetic bills, receipts, offers and ambiguous cases. Begin with 20, expand toward 100 as formats vary. Run a separate evaluation command and record prompt and model versions.

- [ ] Report counts, denominators, classification precision and recall, exact field matches and false completions. Show errors and distinguish fixture tests from live measurements.

## CLA-023 · Test the full workflow

Review integration fixtures and CI isolation.

Run registration through receipt completion against clario_test with a fake model. Include duplicate delivery, ambiguous receipt and cross-account requests. Run in the existing CI workflow.

- [ ] A clean npm ci and npm test pass without provider keys. A deliberately wrong receipt cannot complete the bill.

## CLA-024 · Rehearse the demo

Review environment configuration and deployment checks.

Document a fresh setup and a three-minute demo. Serve the built client and API together. Check HTTPS cookies, secrets, database isolation and log redaction before deploying a synthetic-only demo to an approved host.

- [ ] From a clean checkout reproduce e1, duplicate e1, mismatched receipt and e2. Include measured results and limitations. If hosting is unavailable document local-only status.

## Review

Which false positive would harm users most? Show one failure you fixed and one limitation that remains.

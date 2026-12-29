# Bills and email intake

[Implementation guide](../docs/design/02-storage.md)

Start after #5. Use the authenticated user for every query. Work in server/src/modules/obligations and emails.

## CLA-006 · Create a bill

Review Mongoose schemas, Zod and integer money.

POST /api/v1/obligations accepts issuer, reference, amountPaise, currency INR and a real YYYY-MM-DD due date. Assign owner and pending status on the server.

- [ ] 201 for B17 at 145000 paise. Reject zero, fractions, impossible dates and client-supplied owner IDs with 400.

## CLA-007 · List bills by due date

Review compound indexes and pagination.

GET /api/v1/obligations filters by status and sorts by dueDate then _id. Default to 20 per page, maximum 50. Index owner, status and due date.

- [ ] Seed two owners and equal due dates. Consecutive pages have stable order and no overlap or foreign rows.

## CLA-008 · Record manual completion

Review conditional updates and idempotency.

PATCH /api/v1/obligations/:id accepts completed. Update only pending bills for this owner and save completedAt and source manual.

- [ ] Repeat the call and confirm the original timestamp survives. Return 404 for another user's bill.

## CLA-009 · Accept sample mail

Review request validation and source records.

POST /api/v1/emails accepts externalId and text from datasets/sample-emails.json. Keep original text, receivedAt, owner and state received. Keep model calls out of this route.

- [ ] Import all three messages. Blank text returns 400. No bill is generated yet.

## CLA-010 · Handle delivery retries

Review unique indexes and duplicate key errors.

Enforce uniqueness on ownerId, source and externalId. Return the original id on an identical retry. Treat changed content for the same key as a conflict.

- [ ] Send two simultaneous copies. Expect one 201, one 200 and one row. Changed text gets 409. A second owner can reuse the id.

## Review

What happens if two requests insert the same message at exactly the same time?

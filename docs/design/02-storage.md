# Bills and mail

[Guide index](README.md) · [Input examples](../../datasets/sample-emails.json)

[Final collection definitions and indexes](data.md)

## Collections

```mermaid
erDiagram
    USER ||--o{ EMAIL : owns
    USER ||--o{ BILL : owns
    EMAIL o|--o| BILL : originates
    EMAIL o|--o| BILL : settles
    BILL ||--o{ REMINDER : schedules
    BILL o|--o{ ACTIVITY : records
```

Use Mongoose model names User, Obligation, Email, Reminder and Activity. BILL in this drawing is an Obligation. References are ObjectIds, not copies of whole records. Start with the first three models. Add the last two in [matching](04-matching.md).

| Obligation field | Type and rule |
| --- | --- |
| ownerId | Required User id from req.user.id |
| issuer, reference | Trimmed nonblank strings. Preserve leading zeros on the reference. |
| issuerKey, referenceKey | Lowercase trimmed values for lookup. Collapse repeated spaces in the issuer. Keep punctuation. Compute on the server. |
| amountPaise, currency | Positive safe integer and literal INR |
| dueDate | YYYY-MM-DD. Check year, month and day round-trip through UTC, including leap days. |
| status | pending by default, then completed |
| completedAt, completionSource | Absent while pending. When completed use a Date plus manual, receipt or review. |
| sourceEventId, receiptEventId | Optional Email ids. The first is a bill message and the second a payment message. |

| Email field | Type and rule |
| --- | --- |
| ownerId, source, externalId | User id, server-assigned manual or gmail source and nonblank trimmed identifier |
| text, receivedAt | Original unmodified message and server time. Reject blank text. |
| state | received, ignored, review, receipt_pending, resolving, processed or dismissed |
| candidate, reason | Validated extraction from #13 and a short review code. Optional until processing. |
| obligationId | Optional link to the resulting or settled bill |

Indexes in order of introduction

- #7 Obligation (ownerId, status, dueDate, _id) ascending.
- #10 Email unique (ownerId, source, externalId).
- #15 Obligation unique (ownerId, sourceEventId) only when sourceEventId is an ObjectId.
- #16 Obligation (ownerId, status, issuerKey, referenceKey).
- #18 Obligation unique (ownerId, receiptEventId) only when receiptEventId is an ObjectId.

## Files and calls

In modules/obligations use obligation.model.js, obligation.validation.js, obligation.service.js, obligation.controller.js and obligation.routes.js. Use the same pattern with email in modules/emails. Mount each router once behind requireUser. Keep controllers small. The service functions below receive plain data and return records or a known error.

Public bill fields are id, issuer, reference, amountPaise, currency, dueDate, status, completedAt and completionSource. Return null for absent completion fields. Keep ownerId and normalized keys private.

### 6. Create

POST /obligations → createBill(ownerId,input). Accept only these five keys.

```json
{"issuer":"Demo Power","reference":"B17","amountPaise":145000,"currency":"INR","dueDate":"2027-01-10"}
```

Validate in the service as well so the AI path reuses the same rules. Insert a pending bill. Return 201 with {success:true,obligation}. Reject 0, 14.5, 2027-02-29, a supplied ownerId or a supplied status with 400 and zero writes.

### 7. List

GET /obligations?status=pending&page=1&limit=2 → listBills(ownerId,query). Default page 1 and limit 20. Reject limit outside 1–50. Allow status pending, completed or absent. Build one owned filter for both countDocuments and find. Sort dueDate ascending, then _id ascending. Skip (page−1) × limit. Return 200 with {success:true,items,page,limit,total}.

Seed A with B17, B18 and B19. Give B17 and B18 the same date. Give B a fourth bill. A gets two items on page 1, one on page 2 and total 3 on both. Empty pages return 200.

### 8. Complete

PATCH /obligations/:id accepts only `{"status":"completed"}`. Controller calls completeBill(ownerId,id,{source:"manual"}). Use findOneAndUpdate on id, owner and pending state. Set completion fields together and return the updated bill in the same envelope as #6 with 200. On no match, read by owner and id. Return the existing completion for a repeat or 404 if inaccessible. No reopen operation. Two simultaneous calls must preserve one timestamp.

### 9–10. Import and replay

POST /emails → ingestEmail(ownerId,{externalId,text}). Read e1 from the sample file. Do not send the JSON array to the endpoint. Send one object at a time.

```json
{"success":true,"email":{"id":"E1","externalId":"e1","state":"received"}}
```

E1 is shorthand for the generated id. A new event returns 201. On the compound index duplicate error fetch that owner's original email. Same text → 200 and original state. Different text → 409 EMAIL_CONFLICT. Do not update the original or reset a processed event. Another owner can independently import e1. Wait for Email.init() before testing simultaneous inserts. Processing is a separate call added in #15.

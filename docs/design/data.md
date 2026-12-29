# Collections and state

[Guide index](README.md) · [Functions](functions.md) · [HTTP examples](../api-contracts.md)

This is the target schema after #33. Implement only the fields needed by the current ticket. Use Mongoose timestamps on business records. Every _id is an ObjectId. Use the exact singular model names below and explicitly set collection names to users, emails, obligations, reminders, activities and embeddings. Publish ids as strings. Internal references must resolve within one owner.

```mermaid
erDiagram
    USER ||--o{ EMAIL : imports
    USER ||--o{ OBLIGATION : owns
    USER ||--o{ REMINDER : sees
    USER ||--o{ ACTIVITY : owns
    USER ||--o{ EMBEDDING : owns
    EMAIL o|--o| OBLIGATION : originates
    EMAIL o|--o| OBLIGATION : settles
    OBLIGATION ||--o{ REMINDER : schedules
    OBLIGATION o|--o{ ACTIVITY : concerns
    EMAIL o|--o{ ACTIVITY : explains
    OBLIGATION ||--o{ EMBEDDING : describes
```

An account owns many bills. A bill has zero or one source message and zero or one applied receipt. Many unconfirmed receipts can mention a bill without being linked to it. A pending review lives on the email. Do not create a second review collection.

## Fields

Fields are required unless marked optional. Scope each resource query by ownerId. Reference fields named ownerId and actorId point to User. All business records have createdAt and updatedAt as UTC Date. Validate request bodies with strict Zod schemas before writing.

| Model | Keys | Type and invariant |
|---|---|---|
| User | email, passwordHash | Trimmed lowercase string, Argon2id hash string excluded from public reads. Preserve password whitespace. |
| Obligation | ownerId, issuer, reference | ObjectId, nonblank strings. Reference preserves leading zeros. |
| Obligation | issuerKey, referenceKey | Trim and lowercase. Collapse internal whitespace for issuer only. Preserve punctuation. |
| Obligation | amountPaise, currency, dueDate | Positive safe integer, INR, real YYYY-MM-DD calendar date. |
| Obligation | status, completedAt, completionSource | pending by default. completed requires Date and manual or review. receipt is reserved for isolated auto-match tests. |
| Obligation | sourceEventId, receiptEventId | Optional Email ids. Never set unassigned unique references to a shared placeholder. |
| Email | ownerId, source, externalId | ObjectId, manual or gmail or test-only fixture, and trimmed provider key. The server chooses source. |
| Email | text, receivedAt | Original accepted string, Date. Gmail demo accepts only approved canonical text. |
| Email | state, candidate, reason | Business state below. Optional validated [candidate](03-extraction.md) and safe reason code. |
| Email | obligationId | Optional resulting or settled Obligation id. The Obligation side is authoritative if interrupted. |
| Email | decision, selectedId, decidedBy, decidedAt | Optional confirm or dismiss, optional Obligation id for confirm, actor id and Date. Freeze the choice when claiming a resolution. |
| Email | workState, attempts, nextAttemptAt | queued, running, done or failed. Nonnegative integer starts at 0. Date when eligible. |
| Email | claimId, leaseUntil, lastErrorCode | Optional random claim string, Date and safe error code. Clear claim and lease on exit. |
| Reminder | ownerId, obligationId, localDate | ObjectIds, YYYY-MM-DD in Asia/Kolkata. |
| Reminder | category, state | tomorrow, today or overdue. active or cancelled. |
| Activity | ownerId, obligationId, eventId, actorId | Owner required. Other ids optional. actorId null for system actions. |
| Activity | source, key, reason, from, to | Strings. Source manual, review or system. Key complete/<billId> or dismiss/<eventId>. Dismissal records review → dismissed. |
| Embedding | ownerId, obligationId, model, inputVersion, vector | ObjectIds, model identifier, canonical input version string and nonempty finite number array. Only compare equal model and dimension. |

Session storage is owned by connect-mongo. Store userId and library cookie metadata only. A live Google connection, OAuth state and sync cursor stay in process memory per session. There is no token collection. Losing that memory requires reconnecting. Existing email jobs remain durable.

## Index plan

All directions ascending unless marked ↓. Each row is a distinct index. Keep MongoDB’s built-in _id index.

| Collection | Keys in order | Constraint or query |
|---|---|---|
| users | email | Unique. Catch duplicate-key conflicts. |
| obligations | ownerId, status, dueDate, _id | Paged list with status |
| obligations | ownerId, status, issuerKey, referenceKey | Find exact candidates, then check currency and amount |
| obligations | ownerId, issuerKey, currency, dueDate ↓ | Most recent earlier bill |
| obligations | ownerId, sourceEventId | Unique partial, sourceEventId has BSON type objectId |
| obligations | ownerId, receiptEventId | Unique partial, receiptEventId has BSON type objectId |
| emails | ownerId, source, externalId | Unique. Use source=manual for initial imports. |
| emails | ownerId, state, receivedAt | Review queue |
| emails | workState, nextAttemptAt | Due work |
| emails | workState, leaseUntil | Abandoned claims |
| reminders | ownerId, obligationId, localDate | Unique daily reminder |
| activities | ownerId, key | Unique replay protection |
| activities | ownerId, obligationId, createdAt ↓ | History |
| embeddings | ownerId, obligationId, model, inputVersion | Unique cache entry |

Start #10 with the three-part key. For an existing two-part index, first backfill source for known manual records, compare counts and confirm ownership. Create and verify the new index in development before retiring the old one. Never call syncIndexes against an unfamiliar database.

## Two independent email states

| Input or transition | state | workState |
|---|---|---|
| Imported, ready to claim | received | queued |
| Worker owns a valid lease | received | running |
| Retry delay after transient failure | received | queued |
| Four attempts exhausted | received | failed |
| Unrelated offer | ignored | done |
| Receipt awaiting #18 during development only | receipt_pending | done |
| Uncertain output or a proposed payment | review | done |
| Owner claimed the decision | resolving | done |
| Dismissal finished | dismissed | done |
| Bill created or receipt confirmed | processed | done |

Do not queue a review because the worker finished. On retry first check the durable source and receipt links. Rebuild missing reminders or activity using their unique keys. If a resolving event survives a crash, resume its frozen decision before accepting a new one. A competing or stale decision returns 409. A late worker cannot update a record whose claimId has changed. Manual completion and payment confirmation both require pending status. Exactly one can win.

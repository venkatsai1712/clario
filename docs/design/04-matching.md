# Receipts, reminders and review

> For interactive use follow [the receipt approval rules](07-intelligence.md). Automatic completion below is limited to isolated test fixtures. Confirm an exact match before expecting a completed bill in the dashboard.

[Guide index](README.md) · [Storage rules](02-storage.md)

## 16. Find candidates

In modules/obligations/findCandidates.js define findCandidates(ownerId,fields). Require normalized issuer, reference, amountPaise and currency. Filter by all four, ownerId and pending status. Fetch up to two matches to decide uniqueness. When showing choices for a review, load all relevant owned candidates separately.

| Example | Decision | Reason |
| --- | --- | --- |
| B17 and B18 both cost INR 1450, e2 names B17 | Return B17 only | Distinct references |
| B17 costs INR 1450, e4 says INR 1400 | Review only | AMOUNT_MISMATCH |
| Two identical pending B17 rows | Review with both choices | MULTIPLE_MATCHES |
| Only another owner has B17 | Review without exposing their bill | NO_MATCH |
| Pending transfer, uncertain wording or missing evidence | Review, no close action | UNCERTAIN_PAYMENT |

## 17. Retrieval experiment

Keep this separate from the application. In ai/retrieval/rank.js use rank(queryVector,ownedCandidates,limit=3). Filter by owner first. Cosine similarity is the dot product divided by the product of the two lengths. Skip zero vectors. Sort descending, then by id. Return id, score and source excerpt. Never send a suggestion into completeBill.

Use a fixture query “Demo Electricity” with [1,0]. Give Demo Power [1,0], Demo Water [0,1] and a foreign account [1,0]. Expect only the first two in that order. Repeat with an empty list. Synthetic vectors test ranking only. Real embeddings are optional. For real labelled cases compare exact matches against correct ids appearing in the top three. Count cases with no valid answer separately. Stop here without adding a vector database.

## 18. Propose a match and protect against replay

In modules/obligations/reconcile.js implement reconcile(ownerId,eventId). Call it from #15. Use the saved original text and validated candidate. All writes stay on the server.

```mermaid
flowchart TD
  A[Owned receipt] --> B{Receipt already linked?}
  B -->|Yes| C[Return previous completion]
  B -->|No| D{Evidence verified?}
  D -->|No| E[Open review]
  D -->|Yes| F{Exactly one pending match?}
  F -->|No| E
  F -->|Yes| K{Approved by owner?}
  K -->|No| E
  K -->|Yes| G[Conditional update]
  G --> H{Updated?}
  H -->|Yes| I[Link event and cancel reminders]
  H -->|No| J[Reload receipt link]
  J -->|Same receipt| C
  J -->|Other change| E
```

Reuse #8 with the expected matching fields in the write filter. Set completed, completedAt, completionSource=review for an owner decision (receipt only in isolated tests) and receiptEventId in one bill update. Then set the event to processed with obligationId. A replay repairs missing event links, reminders and history before returning. A mismatch never overwrites a manual completion. The unique receipt index prevents one payment closing two bills.

## 19. One reminder per local day

Reminder fields are ownerId, obligationId, localDate (YYYY-MM-DD), category (tomorrow, today or overdue) and state (active or cancelled). Unique index on ownerId, obligationId and localDate.

- jobs/reminders.js exports runReminders(now). Convert now into calendar parts in Asia/Kolkata. Compare the due date with today and tomorrow as calendar days. Skip future dates beyond tomorrow and all completed bills.
- modules/reminders/reminder.service.js upserts today's row. List only today's active reminders for owned pending bills. Every completion calls cancelReminders(ownerId,billId).
- Register node-cron once in server.js after connecting. Use expression `0 9 * * *` and timezone Asia/Kolkata. Inject a fixed clock in tests. No email delivery.
- GET /reminders returns 200 with {success:true,items:[{id,obligationId,localDate,category}]}. For a January 10 bill, 2027-01-09T18:29:59Z gives tomorrow, one second later today. Running twice must not add a second row.

## 20. Review queue and history

An Email in review state is the queue item. No review collection. Use modules/emails/review.service.js and modules/activities/activity.service.js. Mount routes under the shared API prefix.

| Request | Response |
| --- | --- |
| GET /reviews | 200 {success:true,items:[{eventId,excerpt,reason,candidates,canConfirm}]}. Each candidate includes id, issuer, reference, amountPaise and dueDate. |
| POST /reviews/:eventId/resolve | Body `{"decision":"confirm","billId":"B1"}` or `{"decision":"dismiss"}`. Use a real id. Return 200 {success:true,state,obligationId}. |
| GET /obligations/:id/activities | 200 {success:true,items:[{source,reason,from,to,createdAt}]}, newest first. Check bill ownership first. |

Allow confirmation only for a verified receipt with one or more exact matches. Recompute candidates before writing. Require a selected owned exact match still pending. A wrong amount can be dismissed only. A user can separately mark a bill paid manually. A foreign event or bill returns 404. An invalid choice returns 400. A stale or conflicting decision returns 409 REVIEW_CHANGED. An identical replay returns the prior result.

Confirm calls the completion path with source review. Dismiss sets dismissed on the event without changing any bill. Guard each write by the expected current state. Use Activity fields ownerId, optional obligationId, optional eventId, actorId (null for automatic), source, reason, from, to, createdAt and key. Make (ownerId,key) unique. Upsert by complete/<billId> or dismiss/<eventId>. Persist a dismissal even without a bill. Verify one history entry after a retry. For this single-process demo process decisions sequentially per event. Multi-process atomicity is outside this build.

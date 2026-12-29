# Interview practice by issue

[Guide index](README.md) · [Evidence checklist](../demo.md)

Before opening a pull request, explain the choice without reading the suggested answer. Then find the test that would fail if you removed the safeguard. Report design intentions separately from measurements.

## [server](01-server.md)

### [CLA-001 · Serve a health check](https://github.com/venkatsai1712/clario/issues/1)

If the database goes offline after startup, what can a successful liveness check still tell you?

Importing the app without listen lets Supertest choose an ephemeral port. Health proves the HTTP process responds. Database readiness needs a separate check.

### [CLA-002 · Validate configuration and connect MongoDB](https://github.com/venkatsai1712/clario/issues/2)

What race condition appears if listen runs before the connection promise settles?

Awaiting Mongo startup avoids accepting traffic that cannot persist a bill. Bound the wait so bad configuration fails promptly.

### [CLA-003 · Return consistent JSON errors](https://github.com/venkatsai1712/clario/issues/3)

Why does malformed JSON on a missing route produce 400 before the 404 fallback?

Express parses JSON before dispatch. A malformed body can fail even on a route that does not exist. Test both paths.

### [CLA-004 · Register users and start login sessions](https://github.com/venkatsai1712/clario/issues/4)

Why can two simultaneous signups defeat a check-before-insert approach?

Two requests can pass a lookup before either inserts. A unique email index resolves the race. Translate the loser to 409.

### [CLA-005 · Protect profiles and verify logout](https://github.com/venkatsai1712/clario/issues/5)

Why is clearing a browser cookie alone insufficient to implement logout?

A copied cookie can survive browser cleanup. Destroy the server session and replay the old cookie as proof.

## [storage](02-storage.md)

### [CLA-006 · Create a bill](https://github.com/venkatsai1712/clario/issues/6)

Which of these checks should remain in the service when an email creates a bill?

Reuse amount, date and reference validation in the creation service. The second caller is an extractor, so HTTP-only checks miss it.

### [CLA-007 · List bills by due date](https://github.com/venkatsai1712/clario/issues/7)

Why is sorting by date alone insufficient?

Dates tie. A second sort key (_id) makes stable pages for an unchanged set. Concurrent insertions can still shift offset pagination.

### [CLA-008 · Record manual completion](https://github.com/venkatsai1712/clario/issues/8)

What prevents the second request from overwriting the first completion?

An atomic update matching pending state has one winner. Return the stored result on replay and preserve the first timestamp.

### [CLA-009 · Accept sample mail](https://github.com/venkatsai1712/clario/issues/9)

Why keep raw text alongside future extracted fields?

Original text allows a reviewer to check quoted evidence. Retaining it has a privacy cost, which is why this demo stores synthetic text only.

### [CLA-010 · Handle delivery retries](https://github.com/venkatsai1712/clario/issues/10)

Why is externalId alone the wrong unique key for a multi-user inbox?

Two users may receive the same provider id. Owner, source and externalId distinguish mailboxes and import paths.

## [extraction](03-extraction.md)

### [CLA-011 · Isolate the model call](https://github.com/venkatsai1712/clario/issues/11)

What would change if a different model provider replaced Gemini?

A provider interface isolates SDK calls and errors. The schema, validation and tests can remain unchanged.

### [CLA-012 · Classify messages](https://github.com/venkatsai1712/clario/issues/12)

Why is a false receipt more consequential than an irrelevant message sent to review?

An incorrect receipt can hide money still owed. Track false completions separately and require explicit confirmation.

### [CLA-013 · Return structured fields](https://github.com/venkatsai1712/clario/issues/13)

What can a schema guarantee, and what still requires the original email?

A schema checks shape, types and allowed labels. It cannot prove the quoted amount belongs to the correct bill.

### [CLA-014 · Check the source](https://github.com/venkatsai1712/clario/issues/14)

How can a quote appear verbatim but support the wrong field?

A price in an advertisement can be present verbatim. Pair the quote with the reference and payment context. Reject conflicting totals.

### [CLA-015 · Process one stored event](https://github.com/venkatsai1712/clario/issues/15)

What happens if the process crashes between writing the bill and updating the email?

After the bill is written, its unique source link lets a retry repair the email instead of creating another bill.

## [matching](04-matching.md)

### [CLA-016 · Find matching bills](https://github.com/venkatsai1712/clario/issues/16)

Why is it unsafe to pick the newest bill when several match?

Most recent is a heuristic. Use reference, issuer, amount, currency and owner. Defer ambiguity to the user.

### [CLA-017 · Compare semantic retrieval](https://github.com/venkatsai1712/clario/issues/17)

How could a high similarity score still point to the wrong month?

Semantic proximity may reflect an issuer shared across months. Use ranking to suggest sources only. Measure hit@3 against exact search.

### [CLA-018 · Reconcile a receipt](https://github.com/venkatsai1712/clario/issues/18)

Why check prior receipt usage before looking up pending candidates?

Replay after B17 closes could otherwise match a newly opened duplicate. Check receiptEventId before searching for pending candidates.

### [CLA-019 · Schedule reminders](https://github.com/venkatsai1712/clario/issues/19)

If two scheduler instances both run at 9 AM, what prevents duplicate reminders?

Two schedulers can read the same rows. Upsert by owner, bill and local day under a unique index. Test midnight and repeat runs.

### [CLA-020 · Resolve uncertain matches](https://github.com/venkatsai1712/clario/issues/20)

What if the bill is completed while a user has the review screen open?

Eligibility can change after the page loads. Check it again at write time. Reject stale choices and repair only identical retries.

## [dashboard](05-dashboard.md)

### [CLA-021 · Show what needs attention](https://github.com/venkatsai1712/clario/issues/21)

Which data should be refetched after a receipt is processed, and why?

Refetch bills, reminders and reviews after a decision. Local-only edits risk a stale reminder. Discard outdated responses after logout.

### [CLA-022 · Measure extraction quality](https://github.com/venkatsai1712/clario/issues/22)

Why would high overall accuracy hide a serious false-payment problem?

An imbalanced set can disguise dangerous false receipts. Show per-class scores, rejected proposals and actual writes separately.

### [CLA-023 · Test the full workflow](https://github.com/venkatsai1712/clario/issues/23)

Which integration bug would be missed if you mocked the entire bill service?

The extractor may return a valid amount in rupees while storage expects paise. A real database and HTTP round trip expose the mismatch.

### [CLA-024 · Rehearse the demo](https://github.com/venkatsai1712/clario/issues/24)

If you had three minutes in an interview, which two failure cases would best show why the backend checks matter?

Demonstrate duplicate delivery and a short payment. One shows data integrity, the other shows why extraction does not authorize a write.

## [inbox](06-inbox.md)

### [CLA-025 · Connect a dedicated Gmail test account](https://github.com/venkatsai1712/clario/issues/25)

Why does a Gmail label narrow what you fetch but not what the OAuth grant permits?

Read-only grants access across the dedicated mailbox. The application filters by label after consent. Keep testing isolated and support disconnect.

### [CLA-026 · Import labelled Gmail messages without copying the inbox](https://github.com/venkatsai1712/clario/issues/26)

Why would using threadId silently lose a payment confirmation?

Replies share thread ids. Each message id represents one event, so a receipt in the same thread remains visible.

### [CLA-027 · Process new mail automatically and recover interrupted work](https://github.com/venkatsai1712/clario/issues/27)

What is the difference between processing a message twice and creating two bills?

Delivery can repeat. The source index, lease and replay repair yield one effect despite retries. A lease alone cannot guarantee one write.

## [intelligence](07-intelligence.md)

### [CLA-028 · Measure real extraction against a rules baseline](https://github.com/venkatsai1712/clario/issues/28)

When would you choose the rules baseline over the model?

Rules may win on a fixed template at low latency and cost. Use measured changes on unseen wording to justify a model call.

### [CLA-029 · Retrieve prior bills to explain a new charge](https://github.com/venkatsai1712/clario/issues/29)

What prevents a relevant-looking but unrelated bill from changing account state?

Filter before retrieval, verify previous issuer and date, compute amounts in code and reject unsupported citations. Similarity alone is insufficient.

### [CLA-030 · Require evidence and approval for inbox receipts](https://github.com/venkatsai1712/clario/issues/30)

Why can amount and bill reference agree even if no payment happened?

Email evidence is a claim, not a bank record. Show the source and let the owner decide. Record this as user-confirmed tracking.

## [reliability](08-reliability.md)

### [CLA-031 · Make sync failures visible and bound repeated requests](https://github.com/venkatsai1712/clario/issues/31)

What stops a repeated click from multiplying model costs?

Bound manual requests, allow one sync per connection, deduplicate sources and cap retries. Distinguish rate limits from upstream quota.

### [CLA-032 · Run a reproducible local release and failure drill](https://github.com/venkatsai1712/clario/issues/32)

Why keep application and worker together for this scale, and when would you split them?

A single process reduces operational work. Split when background jobs degrade request latency or need independent scaling. Shared leases still matter.

### [CLA-033 · Demonstrate the complete inbox-to-receipt workflow](https://github.com/venkatsai1712/clario/issues/33)

Which failure would make you turn off automatic processing, and what would still work?

Pause processing on cross-account leakage or unsafe completions. Keep isolated manual tracking available only when ownership is verified. Explain the exact test that must pass before resuming.

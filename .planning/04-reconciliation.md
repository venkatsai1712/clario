# Receipts and reminders

[Implementation guide](../docs/design/04-matching.md)

Start after CLA-015. Work in obligations, reminders, activities and ai/retrieval. Use a fixed clock in tests.

## CLA-016 · Find matching bills

Review exact queries and compound indexes.

Implement an owner-scoped lookup by normalized issuer, bill reference, amount and currency. Return pending candidates without modifying them.

- [ ] Use two billing periods with the same consumer ID. Only the referenced period matches. Missing reference requires review.

## CLA-017 · Compare semantic retrieval

Review embeddings, cosine similarity and top-k retrieval.

For unmatched receipts try a small experiment with synthetic issuer aliases. Retrieve up to three owned candidates and show their source text for review. Start with local fixture vectors, then compare real embeddings with exact lookup before considering Atlas Vector Search.

- [ ] Report hit rate on labelled aliases. No foreign records or status writes. Keep the experiment offline if it adds no value.

## CLA-018 · Reconcile a receipt

Review conditional writes and replay protection.

A verified receipt can propose an exact candidate. Only the owner approves interactive completion. Save its event id and timestamp. Send ambiguous or conflicting receipts to review.

- [ ] e2 opens review. Approving B17 closes it once. Replay does nothing. A partial payment, two candidates or a different currency never auto-close.

## CLA-019 · Schedule reminders

Review clock injection, time zones and unique keys.

Use node-cron for a daily in-app reminder in Asia/Kolkata. Flag overdue, due today and due tomorrow. Deduplicate by owner, bill and local date. Suppress pending reminders on completion.

- [ ] Run twice across local midnight with a fake clock. One reminder per eligible bill and date. Completed bills disappear.

## CLA-020 · Resolve uncertain matches

Review audit records and authorization.

Expose an owned review queue. Allow confirm or dismiss after showing the evidence. Record actor, source, time, reason and previous/new status. Record the owner's confirmation. Automatic matches are tested in isolation only.

- [ ] Dismiss leaves a bill open. Confirm affects one owned bill once. Foreign requests return 404. History explains each decision.

## Review

When does similarity help, and why can it never prove payment?

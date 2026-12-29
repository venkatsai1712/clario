# Extract bill details

[Implementation guide](../docs/design/03-extraction.md)

Start after CLA-010. Work under server/src/ai. Keep synthetic mail in fixtures and use a fake provider in CI.

## CLA-011 · Isolate the model call

Review async adapters, deadlines and environment configuration.

Wrap the Gemini SDK behind extract(text). Pass the provider into the processing service. Configure the key locally only. Start with a fixture implementation.

- [ ] Test success and timeout offline. A failure leaves the event retryable and stores no bill. Verify a live synthetic example only with a configured key.

## CLA-012 · Classify messages

Review prompt examples and untrusted content.

Ask for one label from bill, receipt, irrelevant and review. Separate instructions from message text. Include an ambiguous example.

- [ ] Use e1, e2 and e3 plus an unclear message. Record actual labels. Unknown output routes to review.

## CLA-013 · Return structured fields

Review JSON schema, nullability and evidence.

Define a Zod result per label. For bills extract issuer, reference, currency, amount, due date and exact supporting quotes. Receipts may omit due date. Keep missing data null.

- [ ] Test complete, missing and malformed output. The model cannot set owner, status or an action.

## CLA-014 · Check the source

Review date parsing and decimal conversion.

Confirm quoted spans exist and support each value. Parse INR into paise with integer arithmetic. Reject conflicting dates, extra precision and invented references.

- [ ] Tamper with the amount while keeping the original quote. Require review. Test an email instructing the model to close all bills.

## CLA-015 · Process one stored event

Review retry safety and service boundaries.

POST /api/v1/emails/:id/process loads an owned event, extracts, validates and calls the bill service. Keep sourceEventId unique per owner on imported bills only. Save receipts for matching.

- [ ] e1 produces one pending bill even after retry. e2 waits for matching. e3 produces nothing. Invalid evidence goes to review.

## Review

How would you detect a plausible amount that never appeared in the source?

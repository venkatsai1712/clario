# Verify extraction, ground an explanation and request approval

[Design index](README.md) · [#28](https://github.com/venkatsai1712/clario/issues/28) · [#29](https://github.com/venkatsai1712/clario/issues/29) · [#30](https://github.com/venkatsai1712/clario/issues/30)

## 28. Compare extraction methods

Keep the interfaces from #11–15. In providers/rules.js recognize the simple sample formats for bill and receipt. Return review on an unsupported pattern. Never close a bill in a provider. In providers/gemini.js ask for the same schema. Use the same evidence validator on both outputs.

| Profile | Permitted input | Expected evidence |
| --- | --- | --- |
| CI and development | Synthetic fixtures, no network | Repeatable tests |
| Connected local demo | Approved canonical bodies from [demo-mail.json](../../datasets/demo-mail.json) only | A real Gmail event id mapped locally to a live provider run |
| Evaluation command | Separately reviewed, invented held-out dataset only | Raw predictions, verified decisions and counts |

Live mode is an explicit opt-in. Keep keys in the server environment. Check current [Gemini data terms](https://ai.google.dev/gemini-api/terms). Never send headers, addresses, user messages, credentials or arbitrary imported data. Do not silently replace a failed real call with fixture output.

Use the [#22 scoring rules](05-dashboard.md) and the 20 evaluation rows from [the labelled dataset](../../datasets/evaluation-data.json), split equally among the four labels. Freeze expected fields before comparison. Run the rules path first. Then run a separate opt-in Gemini measurement, at most one request per example with a 20-call ceiling. A timeout counts as a failed case. No automated live run in CI.

Record date, input revision, prompt version, model id, number attempted, number failed, latency, precision and recall per label, amount and deadline matches, unsupported proposals and actual unauthorized completions. Report numerator and denominator even for zero failures. Measure dangerous proposals separately because the approval gate blocks completion regardless of model quality. Do not extrapolate a 20-case result to all mail.

## 29. Explain the change from the previous bill

GET /api/v1/obligations/:id/history returns owned earlier bills and verified deltas. POST /api/v1/obligations/:id/explanation explicitly requests generation. Limit it like manual sync. Return 404 for another owner. The History button should work without a model.

1. In ai/retrieval/history.js load the selected owned bill and up to 50 earlier approved synthetic bills for that owner, sorted newest first. Always query the most recent exact issuer and currency match separately. Exclude the current bill, unsupported documents and later dates before constructing any prompt.
2. In ai/retrieval/embed.js embed approved issuer descriptions with the configured [embedding model](https://ai.google.dev/gemini-api/docs/embeddings). Cache by owner, input version, bill and model. Reuse #17’s local cosine ranking over compatible vectors. No vector server. Similar names are suggestions, never proof of issuer identity.
3. Build up to three records including the exact previous bill. Label them S1, S2 and S3 locally. Compute current amount minus previous amount in paise on the server. B17 (145000) minus B16 (130000) is +15000. With no exact previous bill, omit a numeric comparison.
4. Give the generation model only these synthetic records and the computed facts. Ask for a short summary, direction and supporting source labels. Validate returned labels against supplied sources and direction against arithmetic. Render monetary amounts and reference links from server data only. Reject unsupported statements or figures and fall back to a deterministic summary. Do not accept tool commands.
5. Example response follows. Mark generated, exact-only and insufficient-history outcomes distinctly.

```json
{"mode":"generated","current":"B17","previous":"B16","deltaPaise":15000,"direction":"higher","sources":[{"key":"S1","reference":"B16","amountPaise":130000}]}
```

Show “₹150 higher than B16” with a link to the source bill. Evaluate alias retrieval using labelled cases from #17 with exact lookup as the baseline. If retrieval adds no value, report that result honestly.

## 30. A receipt is a proposed match

This section overrides automatic payment completion from #18 for all interactive users. Use the #18 auto-close case only in a dependency-injected synthetic test. Even when using fake model responses, the dashboard follows the approval path. No incoming email or API parameter can enable test mode.

| Condition | Review panel | Permitted change |
| --- | --- | --- |
| One verified exact match | Show reference, issuer, amount and evidence. Require selection. | Confirm or dismiss |
| Several exact matches | List owned choices. None selected initially. | Confirm one or dismiss |
| Amount mismatch or unclear payment | Explain the failing check | Dismiss only |
| Receipt before bill | Show no match | Recheck or dismiss |
| Stale or already resolved | Fetch current status | No duplicate write |

Add POST /api/v1/reviews/:eventId/recheck to rerun the owned lookup without changing a bill. Reuse #20 for confirm and dismiss. On Confirm show “Mark B17 as paid in Clario?” and the exact amount. No money moves. The backend validates the session, checks candidate membership again and refuses any change to the amount or ownership.

Claim the decision on the review event with a conditional open-to-resolving update recording decision and selected id. A competing request cannot change that choice. For confirm, call the conditional bill update from #18 with source review. Cancel reminders and upsert one history row. Set the event resolved and save the result. For dismiss, record only dismissal. On a retry with the same decision, repair unfinished steps using the receipt link and idempotent history key. A different decision returns 409. After refresh show user-confirmed completion and the evidence.

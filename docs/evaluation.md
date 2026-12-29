# Evaluation protocol

[Extraction cases](../datasets/evaluation-data.json) · [Retrieval cases](../datasets/retrieval-cases.json) · [Offline fixture](../server/tests/fixtures/extraction.json)

**Status: prepared inputs, no product results yet.** The checks below validate dataset consistency. They do not establish model accuracy.

## Use the supplied data

1. Run `node scripts/check-examples.mjs` from the repo root. No provider key or installation is required. Run it whenever changing labels or examples.
2. In #22 load the evaluation split only. It contains 20 invented examples, five per class. Keep the other eight reserve cases out of prompt tuning. Never send the id, expected object, split or initialBills to the extractor. Several ids reveal the class.
3. Start each case with a new synthetic owner and its initialBills. The arrays include no match, a short payment, exactly one match and two identical matches. Only text goes to the extractor. Compare the label and normalized fields, then process the proposed action using the same approval policy as the UI.
4. The expected label is the product decision after basic validity checks. For example, an impossible date is review even if a model recognizes a bill. Record both raw and verified labels. Do not silently rewrite a raw prediction in the report. Inspect raw differences from the product label separately.
5. expected.outcome is create, review or ignore. eligibleCount counts exact selectable bills for a receipt. mayComplete means automatic completion **before any owner decision** and is false for every interactive case. Exercise successful confirmation separately using the single-match cases. Counts of unsafe proposals and actual writes answer different questions.
6. In #28 compare rules and real Gemini on identical inputs. Run fake predictions only to verify plumbing. Cap live calls at 20 per explicitly requested run. After tuning report reserve performance separately. Once inspected, do not call reserve examples unseen.
7. In #29 rank the retrieval cases. Filter candidate.owner equal to owner before embedding or scoring. Five rows have a relevant id. Three have no relevant answer. Count the former for hit@3, and report inappropriate confident matches on the latter separately. Never rank an additional account’s record.

## Scorekeeping

For each label, count true positives (TP), incorrect predictions of it (FP) and missed expected instances (FN). Precision = TP/(TP+FP), recall = TP/(TP+FN). If TP=3, FP=1, FN=2, expect 75% precision and 60% recall. Empty denominators are N/A. For each labelled non-null field count exact normalized matches over all expected values. Count missing responses as misses. Keep timeout and rejection counts visible. Report the sample size and raw counts alongside rates.

| Run | Cases | Label scores | Exact amount and date | Unsafe writes | Failures | Latency |
|---|---:|---|---|---|---|---|
| Rules | 20 | Pending | Pending | Pending | Pending | Pending |
| Gemini | 20 | Pending | Pending | Pending | Pending | Pending |
| Reserve after tuning | 8 | Pending | Pending | Pending | Pending | Pending |

Record the git revision, prompt revision, provider model and run date. For each investigated error record the case id, observed output, validation result and regression test. Do not claim a general accuracy rate from this small sample.

# How to demonstrate Clario

[Offline setup](setup.md) · [Evidence rules](evaluation.md) · [Recovery drill](runbook.md) · [Practice questions](design/interview.md)

This is a rehearsal script. Both runs are pending implementation. Do not report timings or test outcomes before observing them.

| Stage | Do | Show |
|---|---|---|
| Baseline | Sign into a fresh synthetic account. Create B16 for INR 1300 due 2026-12-10 and manually complete it. | The owner can see only their own history. |
| Intake | In offline mode import e1. In connected mode label the approved B17 message and use Sync now. Repeat the same operation. | Same bill id, one row, ₹1,450.00. Identify the unique key. |
| History | Open B17 history. Request an explanation if enabled. | ₹150 more than B16. Point to the source. State generated or exact-only. |
| Reminder | In tests use 2027-01-09 09:30 IST and run the reminder job twice. | One reminder for 10 January. Live date may differ. |
| Rejection | Process e4 for INR 1400. | ₹50 short. Dismiss only. Bill remains pending. |
| Approval | Process e2. Refresh before selecting. Then explicitly confirm B17. | Pending until confirmed. Exactly one completion, cancelled reminder and one history entry. |
| Recovery | Show the interruption test and one model error. | Original bill id survives. Explain actual failure and the fix. |
| Sign out | Disconnect Gmail and end the session. | Old cookie replay fails. No credentials on screen. |

Save evidence in the PR with run date, revision, mode, redacted screenshot and test name. Show a successful live OAuth exchange and live model result only if personally verified. State the limitations: synthetic allowlist, no automatic payment, no bank verification, limited data and one process. Never show private messages, credentials, callback URLs or raw logs.

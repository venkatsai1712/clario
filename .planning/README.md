# Development backlog

Open one ticket at a time from the next file when its prerequisite passes. Use the number in the heading as the stable CLA identifier. GitHub numbers will differ as PRs are merged.

| Sprint | Scope | Ready to move on when |
| --- | --- | --- |
| [1](01-backend.md) | Accounts | Two independent sessions stay isolated |
| [2](02-bills.md) | Bills and email intake | Replaying a message is harmless |
| [3](03-extraction.md) | Extraction | Unsupported claims stay out of the database |
| [4](04-reconciliation.md) | Receipts and reminders | Only the right bill closes |
| [5](05-release.md) | Dashboard and evaluation | A clean checkout reproduces the demo |

Allow about two hours per sitting. Split work at the test boundary if you need another day. Keep the next issue in reserve while a PR is open. No fixed deadlines.

For each PR include a passing example and a failure case. Use synthetic data. Track a blocker by writing down the input, expected behavior and actual result.

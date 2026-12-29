# Development backlog

Work through the open issues in order, one PR at a time. Issues #1–24 are the offline foundation. The connected milestone is #25–33.

| Sprint | Scope | Ready to move on when |
| --- | --- | --- |
| [1](01-backend.md) | Accounts | Two independent sessions stay isolated |
| [2](02-bills.md) | Bills and email intake | Replaying a message is harmless |
| [3](03-extraction.md) | Extraction | Unsupported claims stay out of the database |
| [4](04-reconciliation.md) | Receipts and reminders | Only the right bill closes |
| [5](05-release.md) | Dashboard and evaluation | A clean checkout reproduces the offline demo |
| [6](../docs/design/06-inbox.md) | Connected inbox | Labelled mail survives a retry |
| [7](../docs/design/07-intelligence.md) | Applied AI | Explanations cite real prior records and approvals are enforced |
| [8](../docs/design/08-reliability.md) | Operations | A live demo, measurements and restart drill are documented |

Allow about two hours per sitting. Split work at the test boundary if you need another day. Keep the next issue in reserve while a PR is open. No fixed deadlines.

For each PR include a passing example and a failure case. Use synthetic data. Track a blocker by writing down the input, expected behavior and actual result.

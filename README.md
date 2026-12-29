# Clario

Turn synthetic bills into tracked obligations and verify payment receipts against evidence. This is a learning project in progress.

## Week 1 · Backend foundation

Start with [#1](../../issues/1). Use Node 24 and Git. Run these commands from the cloned repository.

```sh
git switch -c feature/CLA-001-health
cd server
npm install
npm test
```

The starter test checks the environment only. The app files contain assignment prompts. Implement #1 before running `npm run dev`. Check with `curl -i http://localhost:3000/api/v1/health`. Commit the lockfile with your first PR.

| Order | Deliverable | Evidence |
| --- | --- | --- |
| [1](../../issues/1) | Health endpoint | Passing HTTP test |
| [2](../../issues/2) | MongoDB startup | Successful and failed connection |
| [3](../../issues/3) | JSON errors | 400, 404 and 500 tests |
| [4](../../issues/4) | Account access | Register and login tests |
| [5](../../issues/5) | Private profiles | Two users and logout replay test |

Use the extra two days for debugging and review. Work on one ticket at a time.

Read the [development guide](CONTRIBUTING.md), [API contracts](docs/api-contracts.md) and [architecture](docs/architecture.md). The dashboard and AI directories reserve space for later work. No real mail, payment data or external integrations this week.

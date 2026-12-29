# Working on a ticket

Before each new issue run `git switch main` and `git pull --ff-only` from the root. Create the branch named in the issue. Read the linked material, write down the expected result and test it. In server run `npm test`. Review `git status` and stage only relevant files.

For #1 from server after implementation:

```sh
git add src/app.js src/server.js tests/integration/health.test.js package-lock.json
git diff --cached
git commit -m "feat: add health endpoint (CLA-001)"
git push -u origin feature/CLA-001-health
```

Open a PR to main with “Closes #1”. Include your testing evidence and request review. Merge after reviewing the diff and resolving failures. At stand-up share completed work, next step and one blocker or question.

## Local development

Start with Node 24. The scripts load server/.env when present. From #2 copy .env.example to .env. Set MONGODB_URI to a local development database or dedicated Atlas database. From #4 supply a fresh random session secret locally and set a separate TEST_MONGODB_URI ending in /clario_test. Never log credentials or use production data. Use test fixtures with unique addresses and remove only those fixtures.

Prefer one failing test and a short reproduction when asking for help. Include what you expected and what happened.

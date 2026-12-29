# Development

Run npm commands in `server/`. Use `npm install` for the first install and commit the lockfile with dependency changes. CI runs `npm ci` and `npm test`.

## Configuration

Copy `.env.example` to `.env` when working with MongoDB. Keep local secrets out of Git. Use separate development and test databases. Tests should refuse to modify a database other than `clario_test` and remove only their own records.

Use synthetic emails and redact cookies and connection strings from logs.

## Pull requests

Branch from current main. Link the issue with `Closes #N`, describe what changed and include a reproducible check. Add a regression test for a bug fix.

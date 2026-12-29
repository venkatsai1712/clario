# Clario

Clario tracks bills from email. A bill opens a pending item. A receipt can close it when the issuer, reference, amount and currency agree. If two bills look alike, the user gets the final say.

The API is under development. Sample messages live in [datasets](datasets/sample-emails.json).

## Local setup

Use Node.js 24. From the project root run

```sh
cd server
npm install
npm test
```

The current test checks that the HTTP test tools load. Once the server entry point is implemented, run `npm run dev` and check `GET /api/v1/health` on port 3000.

See [implementation guides](docs/design/README.md), [API contracts](docs/api-contracts.md) and [local configuration](CONTRIBUTING.md).

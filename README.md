# Clario

Clario tracks bills from email. A bill opens a pending item. Clario checks a receipt against the issuer, reference, amount and currency. The owner reviews the evidence before marking a bill paid.

The API is under development. The [connected demo design](docs/design/06-inbox.md) uses a dedicated Gmail test inbox with invented messages. Sample messages live in [datasets](datasets/sample-emails.json).

## Local setup

Use Node.js 24. From the project root run

```sh
cd server
npm install
npm test
```

The current test checks that the HTTP test tools load. Once the server entry point is implemented, run `npm run dev` and check `GET /api/v1/health` on port 3000.

See [implementation guides](docs/design/README.md), [API contracts](docs/api-contracts.md) and [local configuration](CONTRIBUTING.md).

# Clario implementation guide

Start with [the health endpoint](01-server.md#1-health). Read one numbered section while working on its matching GitHub issue. These are design decisions for the build, not a list of features already running.

| Issues | Guide | Working result |
| --- | --- | --- |
| #1–5 | [HTTP and accounts](01-server.md) | Sign in and read only your own profile |
| #6–10 | [Bills and mail](02-storage.md) | Store a message once, even on retry |
| #11–15 | [Extraction](03-extraction.md) | Turn e1 into a bill using an offline provider |
| #16–20 | [Matching and review](04-matching.md) | Prove why a receipt did or did not close a bill |
| #21–24 | [Dashboard and demo](05-dashboard.md) | Run the same example from a browser and measure errors |

## The smallest useful build

One Express process, one MongoDB database and one React page. Use JavaScript modules and npm. No inbox login, real payments, vector database, agent framework or external queue. Run the scheduled function in the API process. Start with synthetic mail and a fake provider. Keep #17 as a local experiment. A live API key and hosting are optional. Do not report fake predictions as real AI results.

## Follow one request

```mermaid
flowchart TD
  A[Dashboard or Supertest] --> B[Express route]
  B --> C[Check session and input]
  C --> D[Controller]
  D --> E[Service]
  E --> F[(MongoDB)]
  E --> G[Email extractor]
  G --> H[Check evidence]
  H --> E
```

A controller takes validated input from HTTP and sends a response. A service takes plain arguments such as ownerId and input, checks the rules and calls Mongoose. The extractor receives text only. It has no access to user sessions or database writes. Keep these as ordinary functions. Use a separate file only when the guide calls for it.

## Example to keep beside your editor

Use [the three messages](../../datasets/sample-emails.json) with a fresh test account. U1, E1 and B1 below stand for generated database ids. B17 is the reference printed on the bill.

| Action | Stored result | Expected screen |
| --- | --- | --- |
| Import e1 | E1 owned by U1, received | No bill until processed |
| Process E1 | B1 linked to E1, pending, 145000 paise | Demo Power • B17 • ₹1,450.00 |
| Repeat e1 | Same E1 and B1 | Still one row |
| Process e3 | Ignored | No change |
| Process a receipt for B17 worth INR 1400 | Review, amount mismatch | B1 stays open |
| Process e2 | B1 completed, receipt linked | No pending reminder |

## Shared conventions

- All paths in the guides start with `/api/v1`. Only health, registration and login are public. For the rest, take ownerId from the session. Return 404 for a missing or foreign resource.
- MongoDB generates ObjectIds. Return them as string `id` fields. Only expose the fields named in each response. Store instants as Date and return ISO UTC. Store due dates as validated YYYY-MM-DD strings. Store INR amounts as positive safe integers in paise.
- Models use timestamps. Optional linked ids stay absent until assigned. Use a partial unique index restricted to ObjectId values for unique optional links.
- Follow [the shared error envelope](../api-contracts.md). A bad id or input is 400 VALIDATION_ERROR, a missing login is 401 UNAUTHENTICATED, a conflict is 409 and an unexpected failure is 500 INTERNAL_ERROR.
- File paths start at server/src unless otherwise stated. Create files as you reach them. Run tests from server with `npm test`. Use the existing GitHub PR workflow. Never put .env in Git.

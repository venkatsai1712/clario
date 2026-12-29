# Clario

Clario is a bill tracker I’m building to answer a question that usually takes a few searches through an inbox. **Which bills do I still need to pay?**

The idea is to keep a bill, its due date and the receipt that goes with it in one place. I want to be able to open a bill and see exactly why it’s still pending or when I marked it as paid.

**Status** · Early development. The repo contains the backend starter, API contracts, screen designs and synthetic test data. The dashboard, Gmail sync and AI pipeline are still to be implemented.

## What happens when a receipt arrives?

Take these two messages from the [sample inbox](datasets/demo-mail.json).

> Demo Power bill B17 for INR 1450 due 2027-01-10.

> Demo Power received INR 1400 for bill B17.

The issuer and bill number match, but the payment is ₹50 short. Clario should keep B17 open and show the difference. If a receipt for the full ₹1,450 arrives, I should be able to check the original message and confirm the match.

![Review screen design showing an exact match beside a receipt that is ₹50 short](docs/design/screens/review.svg)

*Design preview · [See the other screens](docs/design/screens.md)*

Clario records a user’s decision. It never moves money or verifies a bank transfer.

## How I’m building it

I’m using JavaScript throughout, with a React and Vite dashboard, an Express API on Node.js and MongoDB for storage.

- **Email intake.** Start with synthetic messages, then connect a dedicated Gmail test account through read-only OAuth. Importing the same message twice should leave one bill, even if processing stops halfway through.
- **Extraction.** Gemini proposes the issuer, reference, amount and due date, along with the words it used as evidence. The API checks those quotes against the email before saving a bill.
- **Reminders.** A scheduled job checks pending bills each day in India time. Confirming a payment clears its reminders and records the decision in the bill’s history.
- **Bill history.** I’m using retrieval to find earlier bills and explain changes. For example, if B16 was ₹1,300 and B17 is ₹1,450, the API calculates the ₹150 increase and links back to B16. Similarity alone can’t mark a bill as paid.

I’m keeping the worker and API in one process for now. MongoDB stores unfinished jobs so the worker can pick them up after a restart. The [request diagrams](docs/design/flows.md) show where retries and duplicate checks happen.

## Run the starter checks

You’ll need Node.js 24 and npm. From the repository root, run

```sh
node scripts/check-examples.mjs
cd server
npm install
npm test
```

The first command checks the example data and API responses. The server test checks that Express and Supertest load correctly. Neither check needs MongoDB, Gmail access or a Gemini key.

## How I’ll measure the AI

I want to see when a model does better than a small rules-based parser, especially on emails with missing dates, conflicting amounts or pending payments.

The [evaluation dataset](datasets/evaluation-data.json) contains 20 labelled examples and 8 reserve cases. I’ll compare classification precision and recall, exact matches for amounts and dates, and how often the system proposes an unsafe match. There are no live model results yet.

## Project notes

- [Setup and configuration](docs/setup.md) · [Troubleshooting](docs/runbook.md)
- [API reference](docs/api-contracts.md) · [Data model and indexes](docs/design/data.md)
- [Implementation guide](docs/design/README.md) · [Evaluation plan](docs/evaluation.md)

# Product and design

One Express app. Routes select handlers, controllers translate HTTP input, services enforce business rules and Mongoose models persist data. Keep app creation independent of listening and connecting. For #4 expose a factory to inject a test session store and keep the default app import working. Use HttpOnly and SameSite=Lax cookies for local work. Enable Secure over HTTPS before deployment.

## Data ownership

Users have a unique normalized email, passwordHash and timestamps. Store only userId as identity in the server-side session. Resolve /users/me from that ID. Scope all future bill queries to the authenticated owner.

## Later milestones

1. Store source events with unique (userId, externalId). Track obligations with userId, reference, amount in paise, currency, due date, status and evidence.
2. A model proposes fields and quoted evidence from synthetic text. Validate the schema and verify amounts and identifiers against the source.
3. Match receipts by owner, issuer, unique bill reference, amount and currency. Route ambiguous matches to review. Semantic retrieval may suggest candidates. It cannot authorize completion.
4. Show pending bills and reminders in React. Evaluate extraction and false completions on held-out examples before deployment.

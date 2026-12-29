# Data flow

Express routes pass validated requests to services. Services enforce ownership and business rules. Mongoose persists the records. Importing the app should neither open a socket nor connect to MongoDB.

## Ownership

A session identifies one user. Each query for an email, bill or reminder includes that user's ID. A user's email is normalized and unique. Passwords are stored as Argon2id hashes.

## Example

In [the sample messages](../datasets/sample-emails.json), e1 and e2 mention the same bill, B17. They are separate events. Importing e1 twice should create one bill. Importing e2 can settle it once. The offer in e3 should do neither.

An extractor proposes fields and quotes from the email. The service verifies the source, issuer, bill reference, amount in paise and currency. An account number alone can recur every month. If the evidence cannot identify one bill, keep the bill open for review.

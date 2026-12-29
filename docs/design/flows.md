# Request sequences

[Design index](README.md) · [Function contracts](functions.md) · [HTTP examples](../api-contracts.md)

### Sign in and read a profile · #4–5

```mermaid
sequenceDiagram
    participant UI as Browser
    participant API as Express
    participant DB as MongoDB
    UI->>API: POST /auth/login
    API->>DB: Find normalized email and private hash
    DB-->>API: Account or missing
    alt Invalid credentials
        API-->>UI: 401 INVALID_CREDENTIALS
    else Verified
        API->>DB: Rotate session and save userId
        API-->>UI: 200 and HttpOnly cookie
        UI->>API: GET /users/me with cookie
        API->>DB: Resolve session and current user
        API-->>UI: Public id and email
    end
```

Logout destroys the stored session. A replay of the old cookie must fail even from another browser.

### Import and extract · #9–15

```mermaid
sequenceDiagram
    participant UI as Dashboard
    participant API as API
    participant DB as MongoDB
    participant AI as Extractor
    UI->>API: POST /emails
    API->>DB: Insert by owner, source and externalId
    DB-->>API: New or existing event
    API-->>UI: 201 new or 200 replay
    UI->>API: POST /emails/id/process
    API->>DB: Check ownership and existing links
    alt Already linked
        API-->>UI: Return saved outcome
    else New work
        API->>AI: Approved text only
        AI-->>API: Untrusted JSON
        API->>API: Validate schema and source quotes
        alt Verified bill
            API->>DB: Insert source-linked bill and save result
        else Unclear content or receipt
            API->>DB: Create review or ignore offer
        end
        API-->>UI: Event state and linked id
    end
```

A different body under the same key returns 409. A timeout does not become an irrelevant message.

### Gmail connection and sync · #25–26

```mermaid
sequenceDiagram
    participant UI as Browser
    participant API as Clario
    participant G as Google
    participant DB as MongoDB
    UI->>API: POST /gmail/connect
    API-->>UI: Consent URL with one-time state
    UI->>G: Approve dedicated account
    G-->>UI: Return to callback
    UI->>API: GET /gmail/callback
    API->>API: Verify owner, state and expiry
    API->>G: Exchange code on server
    G-->>API: Session-lifetime access
    API-->>UI: Redirect home
    UI->>API: POST /gmail/sync
    API->>G: List labelled ids and get unseen messages
    API->>API: Require approved synthetic plain text
    API->>DB: Queue accepted records
    API-->>UI: Counts only
```

Missing label means stop. No fallback to the full mailbox. The app does not need Gmail write access.

### Worker interruption · #27 and #32

```mermaid
sequenceDiagram
    participant W as Runner
    participant DB as MongoDB
    participant AI as Extractor
    W->>DB: Claim one record for 60 seconds
    W->>AI: Extract with 10 second deadline
    alt Temporary failure
        W->>DB: Queue next attempt or mark failed
    else Bill verified
        W->>DB: Save bill with unique source link
        Note over W,DB: Simulated crash before recording result
        W->>DB: Claim after expiry with fresh claimId
        DB-->>W: Existing bill for this source
        W->>DB: Repair result and finish current claim
    end
```

Test attempts at seconds 0, 15, 45 and 105 when calls fail instantly. A longer Retry-After takes priority. A stale claim cannot finalize a new runner's work.

### Receipt approval · #18–20 and #30

```mermaid
sequenceDiagram
    participant U as Owner
    participant API as Review service
    participant DB as MongoDB
    U->>API: Select B17 and confirm
    API->>DB: Recheck ownership, evidence and pending state
    alt Changed or mismatched
        API-->>U: Reject choice and refresh
    else Eligible
        API->>DB: Claim the decision once
        API->>DB: Conditionally complete selected bill
        API->>DB: Cancel reminders and upsert history
        API->>DB: Save review outcome
        API-->>U: 200 with completed bill id
    end
```

Dismissal consumes the review without updating the bill. A replay repairs missing side effects and never moves a receipt to another bill.

### Grounded explanation · #29

```mermaid
sequenceDiagram
    participant U as Owner
    participant S as History service
    participant DB as MongoDB
    participant AI as Model
    U->>S: Request explanation of B17
    S->>DB: Owned earlier approved bills only
    DB-->>S: Exact prior bill and candidates
    S->>S: Compute delta and rank eligible sources
    S->>AI: Synthetic facts and temporary source keys
    AI-->>S: Suggested direction and citations
    alt All claims supported
        S-->>U: Cited comparison
    else Timeout or invented evidence
        S-->>U: Exact-only fallback
    end
```

No earlier exact record means no amount comparison. An explanation is read-only for payment status.

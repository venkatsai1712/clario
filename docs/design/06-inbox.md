# A connected test inbox

[Design index](README.md) · [#25](https://github.com/venkatsai1712/clario/issues/25) · [#26](https://github.com/venkatsai1712/clario/issues/26) · [#27](https://github.com/venkatsai1712/clario/issues/27)

Use the existing Express app, MongoDB and React session. This is a local portfolio demo with a real Google connection and invented content. Do not connect a personal or work inbox. Never use it as a payment system. Apply the approval rule in [#30](07-intelligence.md) from the first connected test, even before that issue is complete.

## 25. Connect

1. In an isolated Google Cloud test project enable the Gmail API. Configure an external testing audience and add the dedicated test account. Create a Web OAuth client and register exactly `http://localhost:3000/api/v1/gmail/callback`. Use the same localhost hostname when opening the dashboard. Serve the built dashboard on port 3000 during this test.
2. Run `npm install googleapis` in server. Add GMAIL_ENABLED=false to the example env with empty GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. For the local connected profile only, supply real values in server/.env and enable Gmail. Keep the API and dev server on loopback.
3. Use the [web server flow](https://developers.google.com/identity/protocols/oauth2/web-server) with online access and the single scope https://www.googleapis.com/auth/gmail.readonly. This [restricted scope](https://developers.google.com/workspace/gmail/api/auth/scopes) grants mailbox-wide reading. Label filtering is application behavior. Keep this test private. Public distribution needs a separate Google policy and verification review.
4. In modules/gmail/oauth.service.js keep a Map keyed by session id in memory only. Save a random 32-byte state, owner id and five-minute expiry. On callback check and consume state once, reject a different owner, exchange the code and store the OAuth client privately. Obtain the account profile only to namespace message ids. Never serialize the OAuth client into an Express session or include it in logs. Use no refresh tokens. Clear transient state on every exit.
5. End the connection on expiry, session expiry, logout, explicit disconnect or restart. Stop timers, discard credentials and clear the entry. On explicit disconnect also request token revocation. Before each poll check the session still exists and belongs to this user. Imported synthetic records stay in their account. Reconnect to fetch new mail.

All routes below mount under /api/v1/gmail with the existing account guard. Require same-origin requests for mutations. Handle callback state before accepting the code.

| Route | Controller and result |
| --- | --- |
| POST /connect | beginConnect returns 200 {authorizationUrl}. Navigate to the returned Google URL. |
| GET /callback | finishConnect redirects to / after exchange. Map denial to a safe disconnected state. Reject bad state with 400. Never log the full URL. |
| GET /status | Return {connected,lastSyncAt,queued,failed,reason}. Only the active user's state. |
| POST /sync | syncOnce returns 200 {newCount,duplicates,skipped,hasMore}. Return 409 NOT_CONNECTED when disconnected. |
| POST /disconnect | disconnect returns 204. Repeating is harmless. |
| POST /api/v1/emails/:id/retry | This separate email route returns 202 for an owned exhausted event and 409 if already running. |

## 26. Feed the pipeline

In the dedicated mailbox create a label named ClarioDemo. Prepare separate plain-text messages from [demo-mail.json](../../datasets/demo-mail.json). Use a fresh subject for each, no signature, no quoted reply, no attachment. Apply the label to the bill first, then the mismatched receipt, then the matching one. Never use a real payment document.

In gmail.client.js resolve the exact label id. Fail closed if missing. Call [messages.list](https://developers.google.com/workspace/gmail/api/guides/list-messages) with userId me, labelIds containing that id and maxResults 10. Follow nextPageToken, at most three pages per poll. Retain continuation in the connection until exhausted. Begin the next completed cycle at the first page. This bounded rescan is intentional for a small demo inbox.

In sync.service.js skip known source ids before messages.get(format full). Check the label again and ignore attachments, HTML-only bodies and bodies over 4 KiB. Traverse MIME parts, use one text/plain part and decode base64url as UTF-8. Normalize CRLF and trim outer whitespace for comparison. Require an exact match to one of the invented approved bodies. Otherwise count a skip and discard the data. Never use a provider id or subject as an instruction. Only pass approved canonical text to external models. Keep the test set separate from this allowlist.

Build externalId from a stable account namespace and Gmail message id. Use a unique compound key (ownerId,source,externalId) to distinguish gmail from manual. Migrate existing events to manual and create the new unique index before retiring the old index in the development database. Do not silently drop data. Derive source only from the internal caller. A public request cannot choose fixture mode. Reuse ingestEmail from #9. Responses and logs contain counts, never raw mail.

## 27. Background work without another database

Use jobs/inbox.js to invoke syncOnce every two minutes for connected sessions with a per-account busy flag. Run a separate processNext(now) function in jobs/process-mail.js every five seconds. Start both from server.js only. Use existing Email records as the durable work list. No Redis is required.

| Field | Meaning |
| --- | --- |
| workState | queued, running, done or failed. Keep business state from #15 separate. |
| attempts, nextAttemptAt | Start at 0 and now. Increment on claim. |
| claimId, leaseUntil | New claim id and 60-second deadline. |
| lastErrorCode | Safe code only, never raw HTTP responses. |

Index workState and nextAttemptAt. Atomically claim one due queued job or expired running job with findOneAndUpdate. Guard terminal updates by claimId. Reuse the source index and prior-result check from #15 for side effects. For timeout, 429 or 5xx wait 15, 30, then 60 seconds, honoring a longer Retry-After. After four total attempts mark failed. Reclaiming an expired final attempt must also terminate or repair its saved result. Never spin. A malformed candidate goes directly to review and workState done. Manual retry resets failed jobs only. A stopped process cannot poll Gmail until reconnect, but persisted queued work can resume.

Dashboard: add Connect, Sync now, Disconnect and status above the bill list. While connected refresh status and affected lists every 15 seconds. Do not show a Process button for Gmail. Remove timers on unmount and sign-out. Verify a forced stop immediately after bill insertion produces the same bill id after restart.

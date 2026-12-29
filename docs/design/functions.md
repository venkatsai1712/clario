# Function contracts

[Design index](README.md) · [HTTP inputs and outputs](../api-contracts.md) · [Stored types](data.md)

Read the matching issue row before writing a file. These are JavaScript signatures written as documentation. Names such as User and Bill describe plain values. They do not require TypeScript. Path root is server/src unless marked client. Create files on demand. Functions doing IO return promises of the indicated result. A failed service throws an error with a known code. Only the error middleware decides the HTTP status. A normal absence, such as a lookup returning no candidates, is not an exception.

## Request boundary

Route files export an Express router. Controllers use (req,res,next), call the service once and send the [route response](../api-contracts.md). Return immediately after sending. Never pass req or res to a service. Mount routers once. For example, mounting /api/v1/obligations means the child router handles / and /:id. Use JSON parsing, then sessions, then protected routes, then static files and the JSON fallback. Handle OAuth callback state separately.

## Server and identity

| Issue and file | Call → result | Responsibility |
|---|---|---|
| #1 app.js | default app → Express app | Imports open no sockets. Health is public. |
| #2 config/env.js | parseEnv(values) → {port,mongoUri,sessionSecret,aiProvider,gmailEnabled} | Start with port and URI. Add secrets only in the sprint that needs them. Reject invalid modes. |
| #2 config/database.js | connectDatabase(uri) → Mongoose connection | Await connectivity before startup. Reject on timeout. |
| #2 server.js | start() → {server,stop} | Wire runtime dependencies. stop() ends jobs, HTTP and database connections. |
| #3 middleware/errors.js | missingRoute(req,res,next), handleError(err,req,res,next) → response | Handle parser, known and unexpected errors. Delegate when headers are sent. |
| #4 app.js | createApp({store,secret,provider,clock,gmailClient}) → app | Inject dependencies as reached. First two inputs are sufficient for auth tests. |
| #4 modules/auth/auth.validation.js | registerSchema.parse(body), loginSchema.parse(body) → {email,password} | Reject unknown keys. Convert Zod failures to VALIDATION_ERROR. |
| #4 modules/auth/auth.service.js | register({email,password}) → {id,email} | Insert normalized email and hashed password. Translate duplicate key to EMAIL_TAKEN. |
| #4 same | verifyLogin({email,password}) → {id,email} | Select hash privately. Wrong user or password gives INVALID_CREDENTIALS. |
| #4–5 auth.controller.js | register, login, logout → HTTP | Await session regeneration and save on login. Disconnect any Gmail client and destroy session on logout. |
| #5 middleware/requireUser.js | requireUser(req,res,next) → next or 401 | Resolve the user by session id field userId. Attach req.user={id,email}. |
| #5 modules/users/user.controller.js | me(req,res) → public profile | Read req.user only. |

## Bills and messages

| Issue and module | Call → result | Responsibility |
|---|---|---|
| #6 obligations/obligation.validation.js | parseBill(input) → {issuer,reference,currency,amountPaise,dueDate} | Reject invalid dates, unsafe amounts and extra keys. |
| #6 obligation.service.js | createBill(ownerId,input,sourceEventId?) → Bill | Source id is internal. Compute keys. For import conflicts return only the same owner's existing source-linked record. |
| #7 same | listBills(ownerId,{status,page,limit}) → {items,total,page,limit} | Apply the owner filter to both count and rows. |
| #8 same | completeBill(ownerId,id,{source,receiptEventId?,expectedFields?}) → Bill | Conditional pending update. Only idempotent replays may reuse an earlier result. |
| #9–10 emails/email.service.js | ingestEmail(ownerId,{externalId,text},source) → {created,email} | Server chooses the source. Preserve original on conflict. |
| #11 ai/providers/fake.js or gemini.js | extract(text) → JSON string | No database access. Throw PROVIDER_TIMEOUT or PROVIDER_UNAVAILABLE on transient failure. |
| #12 ai/extraction/classify.js | classify(raw) → {label,value} | Parse once. Unknown or malformed output gives review and null value. |
| #13 ai/schemas/candidate.js | parseCandidate(value) → Candidate or invalid result | Strict label-specific schema. Never accept owner, action or status fields. |
| #14 ai/extraction/validateEvidence.js | validateEvidence(text,candidate) → {ok:true,fields} or {ok:false,reason} | Check quote spans, meanings, money, dates and successful-payment wording. |
| #15 emails/email.service.js | processEmail(ownerId,eventId,provider,claimId?) → Email | Return stored outcomes, repair source links, call provider once, route by validated label. No external call before ownership and source checks. |
| #16 obligations/findCandidates.js | findCandidates(ownerId,fields) → {kind,items} | kind none, one or many. Drop mismatches. Load full eligible choices separately for review. |
| #17 ai/retrieval/rank.js | rank(queryVector,ownedCandidates,limit=3) → [{id,score,excerpt}] | Skip invalid or zero vectors. Sort descending then by id. No writes. |
| #18 obligations/reconcile.js | reconcile(ownerId,eventId) → {state,reason,obligationId} | Recover prior links. Interactive receipts always enter review. Only the test harness can inject automatic settlement. |
| #19 jobs/reminders.js | runReminders(now) → {scanned,upserted} | Compute local calendar categories and upsert once per owner, bill and day. |
| #19 reminders/reminder.service.js | listToday(ownerId,now) → Reminder[] and cancelReminders(ownerId,billId) → count | Exclude completed bills even if cancellation needs repair. |
| #20 emails/review.service.js | listReviews(ownerId) → Review[] | Expose excerpt, reason, candidates and server-derived canConfirm. |
| #20 same | resolve(ownerId,eventId,{decision,billId?}) → {state,obligationId} | Freeze a valid decision, execute, resume interrupted steps and reject conflicts. |
| #20 activities/activity.service.js | recordOnce(ownerId,key,fields) → Activity and history(ownerId,billId) → Activity[] | Upsert one immutable event per key. Return newest owned entries first. |

## Dashboard, integrations and operations

| Issue and module | Call → result | Responsibility |
|---|---|---|
| #21 client/src/services/api.js | request(path,options={}) → JSON or null | Prefix /api/v1. Include cookies. Never parse 204. Throw {status,code} for failures. |
| #21 client/src/pages/Dashboard.jsx | refresh({page,status}) → updates rows, reminders and reviews | Ignore obsolete responses after logout or filter changes. |
| #21 same | importSample({externalId,text}) → updated view | POST once, then process using returned id. No expected fields in the request. |
| #22 ai/evaluation/score.js | score(expectedRows,predictionsById) → counts and rates | Keep denominators stable when outputs are missing. No model call. |
| #22,28 ai/evaluation/run.js | evaluate(rows,provider,limit) → per-row observations | Send only approved synthetic text. Capture timeouts separately. |
| #23 server/tests/fixtures | makeHarness({clock,provider}) → {app,agent,dispose} | Real disposable database, injected transports, cleanup only owned test records. |
| #24 server.js | serveClient(app,distPath) → configured app | Mount static content after API routes. An unknown API must still return JSON. |
| #25 gmail/oauth.service.js | beginConnect(sessionId,ownerId,now) → URL | Issue single-use state with a five-minute lifetime. |
| #25 same | finishConnect(sessionId,ownerId,{state,code},now) → connection status | Consume valid state and exchange once. Keep credentials in memory only. |
| #25 same | disconnect(sessionId) → void and status(sessionId,ownerId) → safe counts | Stop polling. Remove credentials even if remote revocation fails. |
| #26 gmail/gmail.client.js | listPage(labelId,cursor) → {ids,nextPageToken} and getMessage(id) → MIME message | Fetch by message id, never by thread id. |
| #26 gmail/sync.service.js | approvedText(message) → canonical string or null | Recheck label and allowlist after MIME decoding. Reject extra bodies. |
| #26 same | syncOnce(sessionId,ownerId) → {newCount,duplicates,skipped,hasMore} | One active sync per session. Page safely. Save only approved messages. |
| #27 jobs/process-mail.js | claimNext(now) → claimed Email or null and processNext(now) → outcome | Apply a bounded lease. Call #15. Finalize only under the matching claim. |
| #27 emails/email.service.js | retryFailed(ownerId,eventId,now) → queued Email | Reset only an owned failed job. Never insert a replacement. |
| #28 ai/providers/rules.js | extract(text) → JSON string | Same interface as #11, conservative baseline. |
| #29 ai/retrieval/embed.js | embedApproved(ownerId,bill,model,version) → vector | Check approved source before any external call. Reuse cached values. |
| #29 ai/retrieval/history.js | loadHistory(ownerId,id) → {items,deltaPaise} | Strictly earlier calendar days. Require exact issuer and currency for subtraction. |
| #29 same | explain(ownerId,id,provider) → {mode,current,previous,deltaPaise,direction,sources} | Check source ids and figures or fall back to exact history. |
| #30 emails/review.service.js | recheck(ownerId,eventId) → Review | Recompute eligibility without changing a bill. |
| #31 middleware/limits.js | buildLimits(clock) → {login,sync,retry,explain} | Reject over-budget calls with 429 before upstream work. |
| #31 emails/email.service.js | failedFor(ownerId) → [{eventId,attempts,errorCode}] | No message body, address or exception. |
| #32–33 | stop() → completed shutdown | Cancel timers, stop new claims and await shutdown. These tickets add no new business endpoints. |

**Worked call chain.** POST /emails creates E1. POST /emails/E1/process looks up the owned record, reads the approved text, calls extract → classify → parseCandidate → validateEvidence → createBill, then records B1 on E1. If an interruption leaves B1 saved first, retry looks up sourceEventId before calling the model. See [the diagrams](flows.md).

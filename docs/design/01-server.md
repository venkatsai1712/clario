# HTTP and accounts

[Guide index](README.md) · [Request and response contracts](../api-contracts.md)

## 1. Health

Use Node 24. From the project root run the following once.

```sh
git switch -c feature/CLA-001-health
cd server
npm install
npm test
```

The starter test checks imports. Your first test will check a real request.

| Order | File | What to write | What to observe |
| --- | --- | --- | --- |
| 1 | server/tests/integration/health.test.js | Import the app from ../../src/app.js. Pass the app to Supertest. GET /api/v1/health. | Before implementation, the test should fail. A missing default export is expected. |
| 2 | src/app.js | Create the Express app. Enable express.json(). Define GET /api/v1/health. Export the app as default. | Expect 200, a JSON content type and exactly the body below. |
| 3 | src/server.js | Import app. Use PORT or 3000. Only this file calls listen. | npm test exits. npm run dev stays running. |

```json
{"success":true,"message":"Clario API is running"}
```

In a second terminal run `curl -i http://localhost:3000/api/v1/health`. Stop the server. Put PORT=3100 in server/.env and restart. Repeat on 3100. If the test hangs, check whether app.js imports server.js. If curl fails but tests pass, check the port and whether the dev process is running. Commit the lockfile. Stop here for #1.

## 2. Startup

In server, copy .env.example to .env. The npm scripts load it. For local MongoDB use mongodb://127.0.0.1:27017/clario_dev. Start MongoDB before starting the API. Point TEST_MONGODB_URI at a separate clario_test database.

| File | Function | Result |
| --- | --- | --- |
| config/env.js | parseEnv(values) | {port, mongoUri}. Parse decimal integers 1–65535. Default only when missing. Require mongodb or mongodb+srv scheme and host. |
| config/database.js | connectDatabase(uri) | Await mongoose.connect with a 5 second server selection timeout. |
| server.js | start() | Parse process.env, await connection, then listen. On startup failure log a safe cause and exit nonzero. |

Test parseEnv with plain objects. Use an unused database port once to verify that HTTP never opens on connection failure. Do not import server.js in tests.

## 3. Errors

Request order in app.js is JSON parser → health → session middleware from #4 → routes → missingRoute → handleError. In middleware/errors.js export missingRoute(req,res,next) and handleError(err,req,res,next). Unknown routes yield 404 NOT_FOUND. Broken JSON yields 400 INVALID_JSON. For a known service error map its code to a public message. For all other errors use 500 INTERNAL_ERROR. Never echo err.message directly. Test a thrown error on a test-only app.

## 4. Accounts

Use the installed argon2, express-session and connect-mongo packages. No tokens in local storage. Add SESSION_SECRET to real startup validation here. Generate a private random value locally and keep it in server/.env. Use a separate test-only value.

**User** in modules/users/user.model.js has email (required unique trimmed lowercase string) and passwordHash (required string excluded from ordinary queries). Preserve password whitespace. Check 15–128 characters at registration. Never save the submitted password.

| File under modules/auth | Exports and decisions |
| --- | --- |
| auth.validation.js | registerSchema and loginSchema. Both require email and password. Validate before any database call. |
| auth.service.js | register(input) hashes with Argon2id and inserts. Duplicate index error becomes EMAIL_TAKEN. verifyLogin(input) explicitly selects passwordHash, verifies it and returns {id,email}. Missing user and wrong password both yield INVALID_CREDENTIALS. |
| auth.controller.js | register returns 201. login awaits session regeneration, sets session.userId, saves the session and returns 200. logout destroys the session, clears the cookie and returns 204. |
| auth.routes.js | Export a router with POST /register and /login. Add /logout in #5. Mount under /api/v1/auth. |

Add named createApp({store,secret}) in app.js. Keep the default export usable for the health test without opening a database. In server.js create the real app with connect-mongo using the connected Mongo client. In tests pass a fresh MemoryStore per suite. Cookie name clario.sid, path /, HttpOnly, SameSite=Lax, secure on HTTPS. Set resave and saveUninitialized false.

Test with a synthetic account such as learner@example.test and a generated test password. Register twice with different email case. Expect 201 then 409. Login returns 200 and Set-Cookie. The response user contains only id and email.

## 5. Profile and logout

middleware/requireUser.js reads session.userId and loads the account. Missing session or deleted account → 401. Attach only {id,email} to req.user. In modules/users/user.routes.js mount GET /me with this guard. user.controller.js returns {success:true,user:req.user}. Mount under /api/v1/users. Guard logout too.

In server/tests/integration/profile.test.js use separate Supertest agents for Alice and Bob. Alice's /me?id=Bob still returns Alice. Save her cookie only in test memory. Log Alice out, then replay the cookie with a fresh request. Expect 401 while Bob still gets 200. Refuse a test database outside clario_test and remove only fixtures you created.

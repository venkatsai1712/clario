# Local, test and connected setup

[Guide index](design/README.md) · [Troubleshooting](runbook.md)

Do only the section your current issue needs. The repository starts with placeholders. Later commands are acceptance checks for code you implement. No Google account or MongoDB is necessary for the first ticket.

## #1 · Start here

Install Node 24 and Git. Clone the [private repo](https://github.com/venkatsai1712/clario) using your normal GitHub sign-in. Skip cloning if you have a local copy. Work from the repo root.

```sh
git switch main
git pull --ff-only
git switch -c feature/CLA-001-health
cd server
node --version
npm install
npm test
```

The first install produces package-lock.json. Commit it with the health test. After #1 use npm ci from a clean checkout. Run npm run dev from server after writing the listener. In a second terminal run `curl -i http://localhost:3000/api/v1/health`. Expect HTTP 200. See [#1 steps](design/01-server.md#1-health).

## #2–5 · Database and session

1. Copy [server/.env.example](../server/.env.example) to server/.env locally. Use your editor or run `cp .env.example .env` from server on a POSIX shell. Do not overwrite an existing local file.
2. Start MongoDB locally. If using Docker for development, run `docker run --name clario-dev-mongo -d -p 127.0.0.1:27017:27017 -v clario-dev-data:/data/db mongo:8` once. On later starts use `docker start clario-dev-mongo`. Keep the example development and test database names.
3. Alternatively, in a dedicated Atlas development project create a database user limited to your development and test databases, allow only your current IP, copy the Drivers connection string and set distinct database names. Percent-encode reserved characters in URI credentials. Do not put the connection string in a screenshot.
4. From #4 generate a private session value locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Place that output only in server/.env. Restart the API. Verify `git check-ignore .env` from server prints .env.
5. Run integration tests against clario_test only. Make the test harness check the connected database name before writes. Use a separate injected session store and secret. No destructive whole-database cleanup.

## Environment matrix

Read settings in config/env.js. Treat both boolean strings explicitly. The string “false” is truthy in JavaScript. No client variable may contain any secret.

| Key | Local development | Automated tests / CI | Connected local demo |
|---|---|---|---|
| PORT | 3000 | No listener for Supertest | 3000 |
| NODE_ENV | development | test | development |
| APP_ORIGIN | http://localhost:5173 with Vite, otherwise http://localhost:3000 | Inject allowed test origin | http://localhost:3000 |
| MONGODB_URI | clario_dev from example | Do not read as fallback | Separate local clario_demo |
| TEST_MONGODB_URI | clario_test | Required for DB tests | Unused |
| SESSION_SECRET | Private random value from #4 | Inject test-only secret | Separate private random value |
| AI_PROVIDER | fake | fake and injected errors | gemini after #28 |
| GMAIL_ENABLED | false | false, injected mock client | true |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | Empty | Empty | Web OAuth client credentials |
| GOOGLE_REDIRECT_URI | Example value | Mock transport | Exact registered callback below |
| GEMINI_API_KEY, GEMINI_MODEL | Empty | Empty | Required for live inference |
| GEMINI_EMBEDDING_MODEL | Empty | Empty | Required for live #29 vector comparisons |

By #21 run npm run dev in server and client separately. Keep requests relative and proxy /api to port 3000. By #24 run npm run build from client and serve its dist directory from Express. For #32 pass runtime settings into Compose explicitly. Inside the Compose network use host mongo, not 127.0.0.1. Do not package server/.env into the image.

## #25–27 · Dedicated Gmail tester

The Gmail read-only scope covers the mailbox. Use an isolated test account containing invented data only. Do not connect your personal mailbox. Keep the app in testing, not publicly distributed.

1. In [Google Cloud](https://console.cloud.google.com/) create or select a test project. Record its project name locally. Select APIs & Services → Library → Gmail API → Enable. Verify the same project remains selected.
2. In Google Auth Platform → Branding, start setup, enter the demo app name, support email and developer contact. Choose External where appropriate for the test account. Review the configuration before saving.
3. In Audience keep Testing and add the dedicated Gmail address to Test users. Under Data Access add only `https://www.googleapis.com/auth/gmail.readonly`. Do not request send, modify or delete permissions.
4. Under Clients create a Web application OAuth client. Add exactly `http://localhost:3000/api/v1/gmail/callback` as an authorized redirect URI. No trailing slash. Copy the client id and secret privately into server/.env. The Gmail OAuth client and Gemini API key serve different purposes.
5. From server install googleapis when implementing #25. Use the [connection contracts](design/06-inbox.md). Request online access only. After implementation launch the built dashboard at http://localhost:3000, sign in to Clario, click Connect, select the dedicated tester and confirm only the intended permission. A refusal must leave the app disconnected.
6. Create a Gmail label named ClarioDemo. Use the [six approved message bodies](../datasets/demo-mail.json) one at a time as plain text, with no signature or previous thread. Use test accounts you control. Keep subjects distinct. Label one message, sync twice and check one new event followed by a duplicate. A missing label stops import. Disconnect and confirm further polling stops. Restarting requires fresh consent or reconnection.

Official references: [project creation](https://developers.google.com/workspace/guides/create-project), [consent and testers](https://developers.google.com/workspace/guides/configure-oauth-consent), [web credentials](https://developers.google.com/workspace/guides/create-credentials), [scope classification](https://developers.google.com/workspace/gmail/api/auth/scopes) and [OAuth flow](https://developers.google.com/identity/protocols/oauth2/web-server).

## #28–29 · Gemini

1. Open [Google AI Studio](https://aistudio.google.com/). Select a development project you control or import the intended project. Check the project's current tier, costs and quotas before calling the service. Do not enable billing just to run tests.
2. In API Keys create a key for that project following [the current key guide](https://ai.google.dev/gemini-api/docs/api-key). Store it only in server/.env as GEMINI_API_KEY. Do not give this key to React or paste it into GitHub.
3. Choose an available stable text model supporting [structured output](https://ai.google.dev/gemini-api/docs/structured-output) from the [model catalog](https://ai.google.dev/gemini-api/docs/models). Set GEMINI_MODEL to its identifier. For #29 choose a supported [embedding model](https://ai.google.dev/gemini-api/docs/embeddings) and record its identifier and vector dimension. Never mix caches between models.
4. Install @google/genai in server if not installed at #11. Keep the fake adapter as the default. Set AI_PROVIDER=gemini only in the local connected profile. Restart. First verify one approved synthetic bill against the [candidate contract](design/03-extraction.md). Check output fields and source quotes. A rejected call must not create a bill.
5. Use an explicit separate evaluation command when implemented. Never send raw mailbox data, labels, evaluation answers, ids or account details. Read the [data terms](https://ai.google.dev/gemini-api/terms) before use. On completion disconnect Gmail and return AI_PROVIDER to fake and GMAIL_ENABLED to false. Revoke unused credentials in the provider console.

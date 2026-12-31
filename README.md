# BriefReady

BriefReady turns an informal project request into a first-draft brief, evidence-linked findings, and questions to clarify with the client. It is a planning aid; a person should review the output before using it.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

In one terminal:

```sh
cd server
npm install
npm test
npm start
```

In a second terminal:

```sh
cd client
npm install
npm run dev
```

Open the Vite URL printed in the client terminal (usually `http://localhost:5173`). The API listens on port 4000, and Vite proxies `/api` requests to it.

## Deploy to Vercel

Deploy this repository as two Vercel projects:

1. **API:** Import the repository, set the Root Directory to `server`, and deploy the Express app. After deployment, test `https://<api-project>.vercel.app/api/health`.
2. **Client:** Import the same repository as another Vercel project, set the Root Directory to `client`, and set the `VITE_API_BASE_URL` environment variable to the API's base URL. Deploy the client.
3. Set the API project's `CLIENT_ORIGIN` environment variable to the exact client origin and redeploy the API. CORS is restricted to this origin.

Live demo: <https://briefready-visual-identity.vercel.app>. API health: <https://briefready-api-demo.vercel.app/api/health>.

Copy `client/.env.example` to `client/.env.local` to build the client locally against the deployed API. Do not commit real environment files. Leave `VITE_API_BASE_URL` unset for local development through the Vite `/api` proxy.

## How it works

- The React client submits one request to the Express API.
- The server checks input length and analyzes the text in memory with rules; it does not call an AI service or database.
- Confirmed and Unclear findings include source phrases; Missing findings do not invent evidence.
- Evidence phrases can be selected to highlight their exact source in the analyzed request.
- The user can edit the brief and copy or download a Markdown handoff with the brief and ordered clarification questions. Handoffs are created in the browser; nothing is sent to a client automatically.

## Checks

Run `npm test` from `server` for analyzer and HTTP API tests. Run `npm run build` and `npm run lint` from `client` for the frontend checks.

## Limitations and privacy

The rule-based analyzer recognizes a limited set of English phrases and may miss context or classify unusual wording incorrectly. Review every finding against the original request. Requests are processed in memory and are not intentionally stored or logged by the application. Do not paste confidential information unless you have permission.

## User validation

The live demo includes a guided bakery example. For a real evaluation, test it with at least five freelancers or student builders. Ask each person to review the findings against the request, highlight source evidence, edit the brief, and copy or download the handoff.

Record only anonymous, aggregate results; do not retain participants' request text or personal details. Use the same measures for each session:

- **Finding agreement:** findings whose Confirmed/Unclear/Missing status the participant agrees with, divided by findings reviewed.
- **Evidence fidelity:** evidence phrases that exactly appear in the source request, divided by evidence phrases reviewed.
- **Question coverage:** participant-identified clarification needs represented in the generated questions, divided by clarification needs identified.
- **Handoff success:** whether the participant can independently edit the brief and copy or download it.
- **Usefulness:** participant rating from 1 (not useful) to 5 (very useful).

No user-validation results have been collected yet. Add actual session counts and results before making claims about accuracy or usefulness.

| Measure | Result |
| --- | --- |
| Participants | Not collected |
| Finding agreement | Not collected |
| Evidence fidelity | Not collected |
| Question coverage | Not collected |
| Independent handoff success | Not collected |
| Usefulness rating (median, 1–5) | Not collected |

## Competition preparation

Before submission, follow the event's build-window and disclosure rules, publish the repository and a deployed demo, record actual user-validation results, and document team contributions. AI assistance was used while implementing this software; disclose the tools and scope required by the event. No AI model is invoked at runtime.

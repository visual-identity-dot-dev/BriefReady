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

## Deploy the API to Render

The root `render.yaml` defines a Render web service for the API. In Render, create a new Blueprint from this repository and set `CLIENT_ORIGIN` to the exact origin where the client will be hosted (for example, `https://your-site.onrender.com`). CORS is restricted to that origin.

For a separately hosted client, set `VITE_API_BASE_URL` to the Render API service URL when building the client (for example, `https://briefready-api.onrender.com`). Copy `client/.env.example` to `client/.env.local` for a local build against a deployed API; do not commit real environment files. Leave this variable unset for local development through the Vite `/api` proxy.

## How it works

- The React client submits one request to the Express API.
- The server checks input length and analyzes the text in memory with rules; it does not call an AI service or database.
- Confirmed and Unclear findings include source phrases; Missing findings do not invent evidence.
- The user can edit the brief and copy it or the questions. Nothing is sent to a client automatically.

## Checks

Run `npm test` from `server` for analyzer and HTTP API tests. Run `npm run build` and `npm run lint` from `client` for the frontend checks.

## Limitations and privacy

The rule-based analyzer recognizes a limited set of English phrases and may miss context or classify unusual wording incorrectly. Review every finding against the original request. Requests are processed in memory and are not intentionally stored or logged by the application. Do not paste confidential information unless you have permission.

## Competition preparation

Before submission, follow the event's build-window and disclosure rules, publish the repository and a deployed demo, record actual user-validation results, and document team contributions. AI assistance was used while implementing this software; disclose the tools and scope required by the event. No AI model is invoked at runtime.

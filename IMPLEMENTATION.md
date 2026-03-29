# Implementation Guide

This file explains how the Smart Rail Assistant is implemented, how the pieces fit together, and how to run it successfully on your machine.

## Overview

The project is split into two apps:

- `apps/server`: Node.js + Express backend
- `apps/web`: React + Vite frontend

The backend follows the same high-level flow described in the executive summary:

1. The frontend sends a question to `POST /api/chat`.
2. The backend creates an execution plan.
3. The backend validates tool calls against a whitelist and schemas.
4. The backend executes tools in parallel with `Promise.allSettled`.
5. The backend synthesizes a final answer.
6. The frontend renders the answer with a chat-style UI.

If live credentials are not configured, the app still works in mock mode.

## How It Is Implemented

### Backend

Main files:

- `apps/server/src/index.js`: starts the Express server
- `apps/server/src/app.js`: configures middleware, rate limits, and routes
- `apps/server/src/routes/chat.js`: implements `POST /api/chat`
- `apps/server/src/services/planner.js`: builds a tool execution plan
- `apps/server/src/services/toolExecutor.js`: validates and runs tools in parallel
- `apps/server/src/services/narrator.js`: turns tool results into the final answer
- `apps/server/src/services/railApi.js`: rail API and mock rail responses
- `apps/server/src/services/weatherApi.js`: weather API and mock weather responses
- `apps/server/src/db/sqlite.js`: initializes local SQLite tables

Key backend behavior:

- Request validation is done with `zod`.
- Tool calls are restricted to a known whitelist in `toolSchemas.js`.
- SQLite stores cache entries and request logs locally.
- Retry logic is applied for external API calls.
- Mock mode avoids dependency on real keys during development.
- Gemini is the primary live LLM path through Google's `generateContent` API, but the app also has a deterministic fallback planner and narrator when Gemini is not configured.

### Frontend

Main files:

- `apps/web/src/App.jsx`: main chat interface
- `apps/web/src/main.jsx`: React entry point
- `apps/web/src/styles.css`: UI styling

Key frontend behavior:

- Suggested prompts help demo the app quickly.
- A mock mode toggle lets you stay offline-safe.
- Answers are progressively rendered to mimic streaming.
- Errors are shown in the chat instead of silently failing.

## API Contract

### Request

`POST /api/chat`

```json
{
  "question": "Which trains run from Delhi to Mumbai after 5pm?",
  "mock": true
}
```

### Response

```json
{
  "answer": "There are 2 trains between Delhi and Mumbai...",
  "sources": ["mock"]
}
```

## Environment Variables

Copy `.env.example` to `.env` in the repo root.

Important variables:

- `PORT=4000`
- `CLIENT_ORIGIN=http://localhost:5173`
- `DEFAULT_MOCK_MODE=true`
- `SQLITE_PATH=./data/smart-rail.sqlite`
- `VITE_API_BASE_URL=http://localhost:4000`
- `GEMINI_API_BASE_URL=https://generativelanguage.googleapis.com/v1beta`
- `GEMINI_MODEL=gemini-2.5-flash`

Optional live integrations:

- `GEMINI_API_BASE_URL`
- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `RAIL_API_BASE_URL`
- `RAIL_API_KEY`
- `WEATHER_API_BASE_URL`
- `WEATHER_API_KEY`

## Requirements To Run Successfully

Install these first:

- Node.js 20 or newer
- npm 10 or newer

Check them:

```powershell
node -v
npm -v
```

If those commands do not work, install Node.js first before continuing.

## How To Run Successfully

Run all commands from:

`C:\Users\admin\OneDrive\Documents\smart_rail_project`

### 1. Create the environment file

```powershell
Copy-Item .env.example .env
```

Keep `DEFAULT_MOCK_MODE=true` if you want the safest first run.

Recommended Gemini-ready `.env` values:

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
DEFAULT_MOCK_MODE=true
SQLITE_PATH=./data/smart-rail.sqlite
GEMINI_API_BASE_URL=https://generativelanguage.googleapis.com/v1beta
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
RAIL_API_BASE_URL=https://indianrailapi.com/api/v2
RAIL_API_KEY=
WEATHER_API_BASE_URL=https://api.openweathermap.org/data/2.5
WEATHER_API_KEY=
VITE_API_BASE_URL=http://localhost:4000
```

### 2. Install dependencies

```powershell
npm install
```

This installs both workspace apps.

### 3. Start the backend

Open terminal 1:

```powershell
npm run dev:server
```

Expected backend URL:

`http://localhost:4000`

Health check:

```powershell
Invoke-WebRequest http://localhost:4000/health
```

### 4. Start the frontend

Open terminal 2:

```powershell
npm run dev:web
```

Expected frontend URL:

`http://localhost:5173`

### 5. Use the app

- Open `http://localhost:5173`
- Keep mock mode enabled for the first run
- Try a prompt like:

`Which trains run from Delhi to Mumbai after 5pm?`

## How To Run With Live APIs

After the mock flow works:

1. Put real values into `.env` for rail and weather keys.
2. Add your `GEMINI_API_KEY`.
3. Keep `GEMINI_API_BASE_URL` as `https://generativelanguage.googleapis.com/v1beta` unless you intentionally need something else.
4. Keep `GEMINI_MODEL=gemini-2.5-flash` unless you want to test another Gemini model.
5. Restart both terminals.
6. Turn mock mode off in the UI.

If a live API fails, switch mock mode back on and verify the endpoint path or key configuration.

## Troubleshooting

### `node` or `npm` is not recognized

Node.js is not installed or not added to PATH. Install it, reopen the terminal, and retry.

### Frontend loads but chat requests fail

Check:

- backend is running on port `4000`
- `VITE_API_BASE_URL` points to the backend
- `CLIENT_ORIGIN` matches the frontend URL

### Live mode fails but mock mode works

That usually means:

- missing API keys
- wrong rail endpoint path for your subscription plan
- weather API key not enabled
- incorrect Gemini API key, base URL, or model name

### SQLite file is not created

Make sure the app can write inside the repo folder and that `SQLITE_PATH` points to a writable path.

## Recommended First Run

For the most reliable first run:

1. Install Node.js
2. Copy `.env.example` to `.env`
3. Leave `DEFAULT_MOCK_MODE=true`
4. Run `npm install`
5. Run backend and frontend
6. Confirm the mock experience works
7. Add live keys only after that

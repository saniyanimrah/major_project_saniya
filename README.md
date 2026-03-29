# Smart Rail Project

This workspace now contains a fresh implementation scaffold for the AI-powered rail assistant described in the executive summary. It is structured as a small monorepo with:

- `apps/server`: Express backend with planner -> tool executor -> narrator orchestration, SQLite caching, mock mode, and request logging.
- `apps/web`: React chat UI with suggested prompts, loading states, mock toggle, and progressive answer rendering.
- `PROJECT_CHECKLIST.md`: phased delivery checklist that can be updated after each prompt.
- `IMPLEMENTATION.md`: implementation details and step-by-step run instructions.

## What is implemented

- `POST /api/chat` contract with request validation.
- Tool planning with a heuristic fallback and optional Gemini API integration.
- Parallel tool execution via `Promise.allSettled`.
- SQLite cache and chat request log tables.
- Mock mode for offline development.
- React chatbot UI with suggested prompts and simulated streaming.
- CI skeleton and a couple of backend tests for the fallback planner/narrator path.

## Project structure

```text
smart_rail_project/
  apps/
    server/
    web/
  .github/workflows/
  PROJECT_CHECKLIST.md
  README.md
```

## Setup

1. Install Node.js 20+ and npm.
2. Copy `.env.example` to `.env` and fill in API keys if you want real LLM or live rail/weather calls.
3. Install dependencies from the repo root:

```bash
npm install
```

4. Run the backend:

```bash
npm run dev:server
```

5. Run the frontend in another terminal:

```bash
npm run dev:web
```

## Environment variables

- `DEFAULT_MOCK_MODE`: set `true` to keep the app usable without API keys.
- `GEMINI_API_BASE_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`: Gemini configuration for planner/narrator prompts.
- `RAIL_API_BASE_URL`, `RAIL_API_KEY`: rail API configuration.
- `WEATHER_API_BASE_URL`, `WEATHER_API_KEY`: weather API configuration.
- `SQLITE_PATH`: local cache and logging database location.

## Notes

- The current shell in this environment does not have `node`, `npm`, or `git`, so the code has been scaffolded but not executed locally here.
- The fallback planner and narrator keep the app useful even before external credentials are configured.
- Gemini is now the primary live LLM path, using the official `generateContent` REST endpoint.
- The Indian Rail endpoint paths are isolated in `apps/server/src/services/railApi.js` so they can be adjusted quickly once you confirm the exact routes available on your API plan.
- The checklist file is intended to be updated as future prompts finish additional phases.

See `IMPLEMENTATION.md` for a fuller explanation of how the project is wired together and the safest way to run it successfully.

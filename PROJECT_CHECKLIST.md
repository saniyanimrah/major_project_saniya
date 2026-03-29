# Delivery Checklist

Updated: 2026-03-29 (prompt 1)

## Phase 1 - Foundation

- [x] Create the repo scaffold for backend, frontend, docs, and CI.
- [x] Add a persistent checklist that can be updated after future prompts.
- [x] Define shared environment variables and top-level setup guidance.

## Phase 2 - Backend orchestration

- [x] Add `POST /api/chat` with request validation and structured error handling.
- [x] Implement planner -> tool executor -> narrator flow.
- [x] Restrict tool execution to a whitelist with schema validation.
- [x] Execute tool calls in parallel with `Promise.allSettled`.
- [x] Add local SQLite cache and request logs.
- [x] Support mock mode and offline fallback behavior.
- [ ] Verify live rail and weather APIs against real credentials.
- [ ] Add richer observability metrics beyond request logging.

## Phase 3 - Frontend UX

- [x] Scaffold a React chat UI.
- [x] Add mock mode toggle and suggested prompts.
- [x] Add loading and error states.
- [x] Add progressive answer rendering to mimic streaming.
- [ ] Connect true backend streaming if we decide to add it later.

## Phase 4 - Quality and operations

- [x] Add basic backend tests for fallback orchestration pieces.
- [x] Add CI workflow scaffold.
- [x] Add README setup and architecture notes.
- [ ] Run installs, tests, and builds in an environment with Node.js available.
- [ ] Add linting and formatting rules once toolchain installation is available.


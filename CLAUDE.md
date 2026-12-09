# CLAUDE.md

## Project
Team Board – a task board for student project teams (who does what, by when). Full spec: `docs/PRD.md`.
Current state: US-01 CRUD, US-02 moves (`PATCH /api/tasks/:id/status`), US-03 assignee + due date, US-05 My tasks
(`GET /api/tasks/my-tasks?assignee=`, "I am" picker until accounts exist).
US-04 slice 1: `POST /api/auth/signup` (bcryptjs hash). Sign-in, teams and invites are not built yet.

## Tech stack
- Frontend: React 18 + Vite + TypeScript (`client/`), plain CSS, no UI library
- Backend: Node.js 20 + Express 5 + TypeScript (`server/`), CommonJS, run with `tsx` in dev
  (Express 5 forwards errors thrown in async handlers to the error handler – just `throw new HttpError(...)`)
- Database: Prisma 5 ORM, SQLite locally (`server/prisma/schema.prisma`)
- Validation: zod (server)
- Tests: Vitest + Supertest (`server/src/**/*.test.ts`, separate SQLite DB `test.db`);
  client Vitest + Testing Library + jsdom (`client/src/**/*.test.tsx`); Playwright E2E (`e2e/`, own servers on :3100/:5174 with `e2e.db`)
- Repo: npm workspaces `client`, `server`. `labs/` is old class exercises – do not edit it.

## Commands (run from the repo root)
```bash
npm install                    # install all workspaces (also runs prisma generate)
cp server/.env.example server/.env   # first time only
npm run db:migrate             # apply Prisma migrations (prisma migrate dev)
npm run dev                    # client http://localhost:5173 + server http://localhost:3000
npm test                       # server API tests + client unit/component tests
npm run test:e2e               # Playwright E2E (first time: npx playwright install chromium)
npm run lint                   # ESLint for client + server
npm run typecheck              # tsc --noEmit for both workspaces
npm run build                  # production build of both workspaces
```
After changing `schema.prisma`: `npm run db:migrate -- --name <change>`.

## Project structure
- `server/src/app.ts` – builds the Express app (no `listen`, so tests can import it)
- `server/src/index.ts` – starts the server
- `server/src/routes/` – one router per resource, zod validation here
- `server/src/services/` – business logic and Prisma calls (no Express objects)
- `server/src/schemas/` – zod schemas
- `server/src/middleware/` – error handler, 404
- `client/src/api/` – fetch wrappers, one file per resource
- `client/src/pages/`, `client/src/components/`
- `docs/` – PRD, problem statement, lab notes

## Conventions
- TypeScript strict; no `any` unless explained in a comment.
- Validate every request body and `:id` param with zod in the route.
- Errors: `{ "error": "<message>" }` with 400 (validation), 404 (not found), 500 (unexpected, no stack trace to the client).
- API paths: `/api/<plural-resource>`, JSON only.
- Files in kebab-case (`task-form.tsx`); React components in PascalCase (`TaskForm`).
- Client never trusts itself: the server re-validates everything.
- Never return `passwordHash` (or any secret field) from the API – map users with `toUserDto()`. *(S4, US-04)*
- Partial changes use their own endpoint (e.g. `PATCH …/status`) – never send a stale copy of the whole object with `PUT`. *(S3, US-02)*
- Routes with a fixed path (`/my-tasks`) are registered **before** `/:id`. *(S3, US-05)*
- Keyboard AC: after an action that re-renders an element, put focus back on it and announce the change (`role="status"`). *(S3, US-02)*
- Date-only values (`YYYY-MM-DD`): use `client/src/dates.ts`; never `new Date("YYYY-MM-DD")` for display (UTC shift).

## Workflow rules for the agent
- For any change bigger than one file: **propose a plan first** (files + why) and wait for approval.
- Only implement what is asked. List extra ideas separately under "Suggestions".
- Do not add new dependencies without saying why and asking first.
- Write or update tests with every API change; run `npm test`, `npm run lint` and `npm run typecheck` before saying you are done.
- Never commit directly to `main`; work on a branch and open a PR. Never run `git push --force`.
- **Never change or delete a test to make it pass without asking.** If a test looks wrong, stop and explain why. *(S4)*
- Tests assert exact status codes and messages (not `toBeDefined()`); never special-case test data in app code. *(S4)*
- E2E and component tests use role-based queries (`getByRole`, `getByLabel`), not CSS classes. *(S4)*
- Never read, print or commit `.env` files or secrets. Use `.env.example` for new variables.
- If something is unclear in the PRD, ask instead of guessing.

# Team Board (course4-teamboard)

A task board for student project teams: who does what, by when.
Built in **Course 4 – The Modern AI Software Developer** with Claude Code.

- Spec: [`docs/PRD.md`](docs/PRD.md) · Problem: [`docs/problem-statement.md`](docs/problem-statement.md)
- Agent rules: [`CLAUDE.md`](CLAUDE.md)
- Current state: US-01 Task CRUD · US-02 status moves (keyboard-friendly) · US-03 assignee / due date / Overdue · US-05 My tasks. No accounts yet (US-04).

## Requirements
- Node.js **20+** and npm 10+ (`node -v`)
- Git

## Setup (first time)
Run everything from the repo root.

```bash
git clone https://github.com/nguyenminhnhat-us/course4-teamboard.git
cd course4-teamboard
npm install                          # installs client + server, generates the Prisma client
cp server/.env.example server/.env   # Windows PowerShell: Copy-Item server/.env.example server/.env
npm run db:migrate                   # creates server/prisma/dev.db (SQLite)
```

## Run
```bash
npm run dev
```
- App: http://localhost:5173
- API: http://localhost:3000/api (the client proxies `/api` to it)

Stop with `Ctrl+C`.

## Other commands
| Command | What it does |
|---------|--------------|
| `npm test` | API tests (Vitest + Supertest, uses a separate `test.db`) |
| `npm run lint` | ESLint on `client/src` and `server/src` |
| `npm run typecheck` | TypeScript check for both workspaces |
| `npm run build` | production build of server (`server/dist`) and client (`client/dist`) |
| `npm run db:migrate -- --name <change>` | after editing `server/prisma/schema.prisma` |

## API
All bodies are JSON. Errors are `{ "error": "<message>" }`.

| Method | Path | Success | Errors |
|--------|------|---------|--------|
| GET | `/api/tasks` | 200 list | |
| GET | `/api/tasks/my-tasks?assignee=Lan` | 200 Lan's tasks, earliest due date first, undated last | 400 |
| GET | `/api/tasks/:id` | 200 task | 400 invalid id, 404 |
| POST | `/api/tasks` | 201 task | 400 validation |
| PUT | `/api/tasks/:id` | 200 task | 400, 404 |
| PATCH | `/api/tasks/:id/status` `{ "status": "doing" }` | 200 task (only `status` changes) | 400, 404 |
| POST | `/api/auth/signup` `{ email, password, name }` | 201 user (no password fields) | 400, 409 email taken |
| DELETE | `/api/tasks/:id` | 204 | 400, 404 |

Task body: `title` (required, 1–80 chars after trim), `description` (≤ 1000), `assignee` (≤ 40), `status` (`todo` \| `doing` \| `done`, default `todo`), `dueDate` (`YYYY-MM-DD`).
`PUT` **replaces** the whole task: fields you leave out go back to their default (`null` / `todo`).

## Troubleshooting
| Problem | Fix |
|---------|-----|
| `Environment variable not found: DATABASE_URL` | You skipped `cp server/.env.example server/.env` |
| `The table main.Task does not exist` | Run `npm run db:migrate` |
| `EADDRINUSE` port 3000 / 5173 | Stop the other dev server, or change `PORT` in `server/.env` (and the proxy in `client/vite.config.ts`) |
| Client shows "Cannot reach the server" | The API is not running; check the `server` lines in the `npm run dev` output |

## Repository layout
| Path | Content |
|------|---------|
| `client/` | React + Vite + TypeScript |
| `server/` | Express + TypeScript + Prisma (SQLite) + zod |
| `docs/` | PRD, problem statement, lab notes |
| `labs/sessionXX/` | class exercises, not part of the app |

## Sessions
| # | Session | Deliverable | Status |
|---|---------|-------------|--------|
| 1 | From Prompt to Running App | M0 – team, repo, problem statement | ✅ |
| 2 | Context Is Everything | M1 – PRD, CLAUDE.md, scaffold + CRUD | ✅ PR #1 merged |
| 3 | Plan → Build → Verify | Features 1–2, AI Engineering Log | ✅ US-02, US-05 (`docs/labs/lab03-notes.md`) |
| 4 | Testing with AI | CI + ≥ 10 tests + Feature 3 | ✅ 69 tests + 2 E2E, CI, US-04 sign-up test-first (`docs/labs/lab04-notes.md`) |
| 5 | Extending Your Agent | automations + Feature 4 | |
| 6 | Rapid UI + MVP | M2 – MVP demo | |
| 7 | Secure AI Code | security report + CI scan | |
| 8 | Code Review & Debugging | review comparison report | |
| 9 | Deploy & Operate | M3 – release candidate | |
| 10 | Demo Day | M4 – final product & report | |

# Lab 02 – Notes (Specs & Agent Context)

**Team:** _<team name>_ · **Date:** 2026-12-02 · **Branch:** `feat/scaffold`

## Part A – Agent as interviewer → PRD v1
> ⚠️ The interview was **simulated**: Claude Code asked the 10 questions *and* proposed the team's answers from the problem statement.
> Full transcript and decisions: `docs/prd-interview.md`. The team must confirm or change each 🟡 answer.

What the interview changed in the PRD (v1 → v1.1):
- Goal narrowed to *our class's teams*, with a measurable success criterion.
- Core pain = finding out too late → US-03 (Overdue) and US-05 (My tasks) confirmed as Must, and the Demo Day flow is defined.
- New criteria in US-04: delete only by creator or leader (403), team switching.
- Out of scope extended: custom columns, labels, multiple assignees.
- Cut order if late: US-06 → invite link → descriptions.

Scope decisions (the team should confirm them):
- **Must (5):** US-01 Task CRUD, US-02 move status, US-03 owner + deadline, US-04 accounts + teams, US-05 My tasks.
- **Should:** US-06 weekly report. **Could:** comments, filter by assignee.
- **Won't:** notifications, real-time sync, attachments, mobile app (see PRD §7 Out of scope).
- Every Must story has ≥ 2 Given/When/Then criteria. Each one names a concrete input and an observable result (status code, message, what is shown).

## Part B – CLAUDE.md
- Started from `Templates/CLAUDE_template.md`. Only **true** commands are listed, and each was run once (see the table below).
- Removed `npm run test:e2e` from the template: Playwright doesn't exist yet. Add it in Session 4.
- Added the rules "Only implement what is asked" and "no new dependencies without asking" (from *Common problems*).
- Rule: `labs/` must not be edited by the agent.

## Part C – Scaffold + CRUD for `Task`
Plan (files) → reviewed against CLAUDE.md:

| Area | Files |
|------|-------|
| root | `package.json` (workspaces, `dev` with concurrently), `eslint.config.mjs`, `.gitignore` |
| server | `prisma/schema.prisma`, `src/app.ts`, `src/index.ts`, `src/db.ts`, `src/schemas/task.ts`, `src/services/task-service.ts`, `src/routes/tasks.ts`, `src/middleware/errors.ts`, `src/routes/tasks.test.ts`, `.env.example` |
| client | `src/api/tasks.ts`, `src/pages/tasks-page.tsx`, `src/components/task-form.tsx`, `src/components/task-card.tsx`, `src/styles.css` |

Libraries beyond the recommended stack, and why:
| Library | Why |
|---------|-----|
| `concurrently` | run client + server with one `npm run dev` |
| `tsx` | run TypeScript server in watch mode without a build step |
| `dotenv` | load `server/.env` |
| `vitest`, `supertest` | API tests (needed so `npm test` in CLAUDE.md is true) |
| `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks` | so `npm run lint` in CLAUDE.md is true |

Decisions / deviations:
- **Express 5** instead of 4. Express 4 does not catch errors thrown in `async` handlers, so a DB error would hang the request. Express 5 sends them to the error handler.
- `.env.example` lives in `server/` (Prisma reads `.env` from there), not in the repo root.
- `PUT` replaces the whole task (documented in README).

### Verification
| Check | Result |
|-------|--------|
| `npm run db:migrate -- --name init` | migration `init` created |
| `npm test` | **17 / 17 passed** |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm run build` | OK |
| `npm run dev` + curl through the Vite proxy (5173 → 3000) | create 201 · empty title 400 "Title is required" · move to doing 200 · delete 204 · get after delete 404 |

Bug the agent caught by its own tests: with `z.union`, an invalid due date returned the vague message `"Invalid input"` instead of the PRD message. Rewritten with `z.preprocess`.

### Still to do by the team
- [ ] Confirm or change the 🟡 answers in `docs/prd-interview.md`, and ask 5 students from other teams Q2 and Q3.
- [ ] Test every CRUD action **in the browser** by hand.
- [ ] Follow the README **word for word on a teammate's machine** (Windows: use the `Copy-Item` command).
- [ ] Open the PR `feat/scaffold → main`, and have **another member** review and merge it.

## Exit ticket – one acceptance criterion each
| Member | Criterion I own |
|--------|-----------------|
| _Product owner_ | US-01: Given the title is empty or only spaces, when I submit, then I see "Title is required" and no task is created. |
| _Tech lead_ | US-01: Given a task exists, when I click Delete and confirm, then it disappears and `GET /api/tasks/:id` returns 404. |
| _QA lead_ | US-02: Given I send status "archived", when the API receives it, then it returns 400 and the task is unchanged. |
| _Security & DevOps_ | US-04: Given I am in team A, when I request a task of team B by id, then the API returns 404. |
| _Reviewer_ | US-03: Given a task's due date is before today and it is not Done, when I view the board, then it shows "Overdue". |

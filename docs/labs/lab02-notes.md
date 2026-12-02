# Lab 02 – Notes (Specs & Agent Context)

**Team:** _<team name>_ · **Date:** 2026-12-02 · **Branch:** `feat/scaffold`

## Part A – Agent as interviewer → PRD v1
> ⚠️ The PRD in `docs/PRD.md` was drafted from `docs/problem-statement.md`. The **team interview has not been done yet**.
> Run the interview prompt from the lab, answer as a team, and update the PRD wherever your answers differ.

Questions to settle in the interview (they are also in PRD §9 *Open questions*):
1. Who exactly is the first user: any course team, or only our class?
2. What do teams use today (Zalo group, Google Sheet, Trello)? Why don't they keep using it?
3. Can a task have several owners, or just one?
4. Who may delete a task: anyone in the team, or only the leader and the creator?
5. Does the instructor need the weekly report in a specific format?
6. One board per team, or several projects per team?
7. Is sign-in with email + password acceptable, or do users expect Google sign-in?
8. What would make a team switch from Zalo: reminders? the overdue view?
9. What is the single most important screen for the demo?
10. What can we cut if we are late in week 6?

Scope decisions made in the draft (the team should confirm them):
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
- [ ] Do the Part A interview and edit `docs/PRD.md`.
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

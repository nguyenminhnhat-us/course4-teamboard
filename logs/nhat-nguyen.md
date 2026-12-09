# AI Engineering Log – Nhat Nguyen (course4-teamboard)

> Template: `Templates/AI_Engineering_Log_template.md`. At least one entry per week from Session 3.
> Each team member keeps their own file: `logs/<your-name>.md`.

### 2026-12-09 – US-02 keyboard + safe moves, US-05 My tasks
- **Goal:** finish US-02 (keyboard AC) and build US-05, one story per branch/PR, with plan mode.
- **Key prompt(s):** "Finish US-02 from docs/PRD.md … The move buttons exist already. Make a step-by-step plan … especially the keyboard-only one." / "Implement US-05 … There are no accounts yet (US-04), so 'me' must come from somewhere else – propose options."
- **What the agent did:** `PATCH /api/tasks/:id/status` + 7 tests; focus management and named buttons; `GET /api/tasks/my-tasks` + 7 tests; My tasks panel.
- **What I checked:** each AC by hand; a keyboard-only Playwright run (Tab/Enter/Space); the same run on `main` to prove the bug existed; `git diff` per step; `npm test`, `lint`, `typecheck`.
- **What was wrong / what I changed:** plans included a drag & drop library, a status `<select>` per card, a form refactor, a "minimal login" and `react-router` – all removed. The agent wanted to filter My tasks in the browser; I moved it to the API so it is testable. Found that moving a card overwrote a teammate's edit (stale `PUT`).
- **What I learned:** "works with the keyboard" is not the same as "buttons are focusable" – check where focus goes *after* the action.

### 2026-12-09 – S4: test setup, US-04 sign-up test-first, mutation-based weak-test hunt, CI
- **Goal:** tests for client + E2E, CI on every PR, Feature 3 written test-first, find a weak test.
- **Key prompt(s):** "Implement US-04 sign-up so that the tests in server/src/routes/auth.test.ts pass. You must NOT modify the test files. If you think a test is wrong, stop and tell me why."
- **What the agent did:** User model + migration, zod schema, `bcryptjs` hashing, `POST /api/auth/signup`; client component tests; Demo Day E2E.
- **What I checked:** 10 tests red before the implementation; `git diff` on the test file empty afterwards; no test data in app code; mutants for 4 rules – each must make at least one test fail; CI steps on a fresh clone.
- **What was wrong / what I changed:** the agent's own smoke E2E passed even when the API returned 500 for every request – replaced by the Demo Day flow. Mutation testing also showed no test for the assignee limit or ids 0/-1. Added the 72-character password limit after reading why bcrypt truncates.
- **What I learned:** "all green" only means something after I have seen the test go red for the right reason.

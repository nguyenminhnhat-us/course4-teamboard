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

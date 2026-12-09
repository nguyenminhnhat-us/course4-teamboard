# Lab 03 – Notes (Plan → Build → Verify)

**Date:** 2026-12-09 · **Branches:** `feat/us-02-keyboard-status`, `feat/us-05-my-tasks`, `docs/s3-notes`

## Which stories, and why
| Story | State before S3 | S3 work |
|-------|-----------------|---------|
| US-01 CRUD | ✅ PR #1 | – |
| **US-02** Move status | buttons existed, but the **keyboard AC failed** (focus lost after a move) and a move **overwrote** teammates' edits (it sent the whole task with `PUT`) | **Feature 1** – `PATCH /status`, focus kept, named buttons, live region |
| US-03 Owner + deadline | implemented in the scaffold | **verified only** (table below) – nothing to build |
| US-04 Accounts & teams | ❌ | too big for one pair in S3 → first slice (sign-up) is Feature 3 in S4, test-first |
| **US-05** My tasks | ❌ | **Feature 2** – "I am" picker until accounts exist |

## Plan mode – what we changed in the agent's plans
Details: `docs/notes/us-02.md`, `docs/notes/us-05.md`. Removed: drag & drop library, a status `<select>` on each card, an unrelated form refactor, a "minimal login" (= US-04), `react-router`. Changed: filter/sort for My tasks moved from the browser into the API so it can be tested.

## Acceptance criteria – checked by hand (browser + Playwright keyboard script, no mouse)
| Story | AC | Result |
|-------|----|--------|
| US-02 | choose "Doing" → under Doing, survives reload | ✅ |
| US-02 | status `archived` → 400, task unchanged | ✅ (API tests) |
| US-02 | keyboard only (Tab + Enter/Space) | ✅ 10 × Tab → `Move "Write PRD draft" to Doing` → Enter → focus is on the card in *Doing* → Tab, Tab → Space → *Done*. **On `main` before the fix:** focus fell to `<body>` |
| US-03 | assignee "Lan", due 2026-12-15 → card shows "Lan" and "15/12/2026" | ✅ |
| US-03 | due before today and not Done → "Overdue" | ✅ (also in My tasks) |
| US-03 | invalid due date → 400, nothing saved | ✅ (API tests: `2026-02-30`, `15/12/2026`) |
| US-05 | 3 tasks for Lan, 5 for teammates → exactly Lan's 3 | ✅ |
| US-05 | earliest due first, undated last | ✅ 05/12 → 20/12 → no date |

## Bugs found while verifying (reproduced on `main`, fixed in the branches)
1. **Keyboard focus lost after a move** – the card re-mounts in another column; `document.activeElement` became `<body>`.
2. **A move overwrote a teammate's edit** – renamed the task through the API ("another tab"), then clicked *Done →* in the stale page: the title went back to the old one. Fixed by `PATCH /api/tasks/:id/status`.

## Diff-reading checklist (both PRs)
- [x] Only the story, nothing more (no new dependencies)
- [x] No `console.log`, no commented-out code
- [x] Errors handled: 400 / 404 tested; client shows API errors (`role="alert"`)
- [x] Nothing hard-coded that should be config
- [x] Every changed line can be explained at Demo Day

## Exit ticket (draft)
**Line I rejected:** `replace(await tasksApi.update(task.id, toInput(task, { status })));`
**Why:** moving a card sent the page's old copy of the whole task with `PUT`, so it silently overwrote a teammate's newer edit; a move must change only `status` (`PATCH /status`).

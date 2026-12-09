# Lab 04 – Notes (Testing with AI)

**Date:** 2026-12-09 · **Branches:** `chore/test-setup`, `ci/github-actions`, `feat/us-04-signup`, `test/grow-suite-e2e`

## Deliverables
| Item | Evidence | Status |
|------|----------|--------|
| Test setup | `chore/test-setup`: client Vitest + Testing Library + jsdom; Playwright with its own API (:3100, fresh `e2e.db`) and client (:5174) | ✅ |
| CI on every PR + `main` | `.github/workflows/ci.yml` (lint → typecheck → tests → Playwright); replayed green on a fresh clone with `CI=true` | ✅ · required check: `docs/notes/ci-branch-protection.md` ⏳ |
| Feature 3 **test-first** | US-04 slice 1 *sign up*: commit `test: US-04 sign-up acceptance tests (failing)` (**10 red**) → `feat(US-04): POST /api/auth/signup …` (**green**). Merge the PR with a **merge commit** so this order stays visible | ✅ |
| Agent did not touch tests | `git diff` of `auth.test.ts` after the implementation: empty; diff grep for test data: none | ✅ |
| ≥ 10 meaningful tests + 1 E2E | **48** server + **21** client tests, **2** Playwright tests (Demo Day flow, blank title) | ✅ |
| Weak test found and fixed | see below | ✅ |

## Why Feature 3 = US-04 (sign up)
Lab text says "Feature 3 / US-03". Our US-03 was already in the scaffold and US-05 was built in S3, so the next Must story is US-04. It is big, so we took its first AC as a slice: *"sign up with email + password ≥ 8 chars, password stored only as a hash"*. Sign-in, teams and invites come next.
- New dependency **`bcryptjs`** (PRD §6 requires bcrypt; the pure-JS version needs no native build on Windows/CI).
- Extra rule from the tests: password ≤ 72 characters, because bcrypt silently ignores the rest.

## Weak-test hunt – mutation testing
We broke the code on purpose and checked which tests still passed:

| Mutant | Before | After |
|--------|--------|-------|
| `GET /api/tasks` always throws (500) | `e2e/smoke.spec.ts` **passed** – it only checked the page heading | replaced by `e2e/demo-day-flow.spec.ts` → **fails** ✔ |
| assignee length limit removed | all 41 server tests passed | `task-validation.test.ts` → **fails** ✔ |
| id `0` / `-1` accepted | all 41 passed | **fails** ✔ |
| Overdue also shown for Done tasks | (no client tests) | `dates.test.ts`, `task-card.test.tsx` → **fail** ✔ |

The weak test was written by the agent in Part A ("app loads the board") – a reminder that agent-written tests need the same review as agent-written code.

## Exit ticket – bug → first test type that catches it
| Bug | Test type |
|-----|-----------|
| `my-tasks` registered after `/:id` → "Invalid id" | **API** (Supertest) |
| Overdue badge on a Done task | **Unit** (`isOverdue`) |
| Focus lost after moving a card with the keyboard | **E2E** (or component test with `toHaveFocus`) |
| Password stored in plain text | **API** test reading the DB row |

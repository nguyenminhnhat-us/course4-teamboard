# Lab 01 – Notes

**Pair:** _<name 1>_ & _<name 2>_ · **Date:** 2026-11-30

## Pre-flight check
| Tool | Output |
|------|--------|
| `git --version` | git version 2.54.0.windows.1 |
| `node -v` | v20.20.1 |
| `claude --version` | _(not on PATH in Git Bash on this machine; the agent was used through the VS Code extension. Run it in your own terminal and paste the version here)_ |

---

## Part A – Vague prompt (`team-board-vague/`)

Prompt: `make me a team task board app`

- **Technologies chosen:** one `index.html` file with plain HTML, CSS and JavaScript. Data goes to `localStorage`. **I did not ask for any of this.** The agent picked it.
- **Files created:** 1 (`index.html`, about 110 lines)
- **How to run:** open `index.html` in a browser (no install, no build)
- **What works:** adding a task (title, assignee, priority), three columns, drag & drop between columns, delete, data survives a reload, works on narrow screens.
- **What doesn't work / problems:**
  - **XSS bug:** the title is inserted with `innerHTML`. A title like `<img src=x onerror=alert(1)>` runs script.
  - A title made only of spaces is accepted (`required` treats `"   "` as filled in).
  - No length limit on the title, and long words overflow the card.
  - Tasks have **no created date**.
  - You can only move tasks by drag & drop, so it does not work with a keyboard or on most touch screens.
  - If the `localStorage` data is corrupt, `JSON.parse` throws and the page stays empty.
- **Things it added that I didn't ask for:** a **priority** field with colour coding, columns named "In Progress" instead of "Doing", a delete button.
- **Unexpected commands:** none. It never ran a command because nothing needed installing.

## Part B – Structured prompt (`team-board-structured/`)

Prompt: the template from the lab, improved with:
- "Move tasks with buttons (← / →), not only drag & drop, so it works with a keyboard."
- "Trim whitespace before validating. Show errors as text, not only as a red border."
- "Render user text safely (no `innerHTML`)."
- "If localStorage has corrupt data, start empty instead of crashing."

**Plan the agent proposed (approved before implementation):**
| File | Responsibility |
|------|----------------|
| `src/types.ts` | `Task` / `Status` types, column list, `validateTitle()` |
| `src/storage.ts` | load/save to localStorage, with checks that skip bad data |
| `src/App.tsx` | form, the 3 columns, move/delete actions |
| `src/main.tsx` | React entry point |
| `src/App.css` | plain CSS, responsive grid |

(Plus config files: `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`.)

**Run commands:**
```bash
cd team-board-structured
npm install
npm run dev      # open the URL Vite prints (http://localhost:5173)
npm run build    # type-check + production build
```

**3 edge cases handled (checked with a script. Re-check by hand in the browser):**
| Edge case | Result |
|-----------|--------|
| Empty or only-spaces title | "Title is required." – task not added |
| 81-character title | "Title must be at most 80 characters (now 81)." – 80 chars is accepted |
| Page reload | tasks persist. Corrupt JSON or an unknown `status` is ignored, so the page still loads |

`npm run build` passes (`tsc --noEmit` strict + Vite build, 33 modules, 145 kB JS).
Committed: `Team board – structured prompt version`.

---

## Part C – Comparison

| Question | Vague prompt | Structured prompt |
|----------|-------------|-------------------|
| Stack chosen | Plain HTML/CSS/JS in one file (agent's choice) | React 18 + Vite 5 + TypeScript, plain CSS (as asked) |
| Files created | 1 | 5 source files + 5 config files |
| Requirements met (out of 5)¹ | 2 / 5 (3 columns ✔, localStorage ✔; wrong stack ✘, no 80-char limit ✘, no created date ✘) | 5 / 5 |
| Bugs you found | XSS through `innerHTML`; whitespace title accepted; crash on corrupt storage; no keyboard/touch support | none found in the edge-case tests |
| Fixes you had to ask for | (would need all of the above) | 0 (the needs were written into the prompt up front) |

¹ The 5 requirements: React+Vite+TS stack · 3 columns · title required ≤ 80 chars · assignee optional + created date · localStorage persistence.

### Hallucination check
Question asked: *"Which version of React did you use, and which React APIs in this code are deprecated?"*

| Claim | Evidence | Correct? |
|-------|----------|----------|
| "React 18.3.1" | `package.json` says `^18.3.1`. `node_modules/react/package.json` says `18.3.1` | ✔ |
| "Uses `createRoot`, `StrictMode`, `useState`, `useEffect`. None are deprecated." | react.dev: `createRoot` replaced `ReactDOM.render` (which was removed in 19). Hooks and `StrictMode` are current | ✔ |
| _Write your own agent's answer here and check it the same way._ | | |

**Wrong assumptions found (with evidence):**
1. **Vague version:** the agent *assumed* a priority field and the label "In Progress" without being asked (`team-board-vague/index.html`, the `<select id="priority">` and the column headers).
2. **Vague version:** the agent *assumed* `required` on the input is enough validation. It isn't: `"   "` passes, and the title is then rendered unescaped through `innerHTML`.
3. **Watch for:** `"react": "^18.3.1"` is a range, not a fixed version. If an agent says "you are on exactly 18.3.1" without checking the lockfile or `node_modules`, it is guessing. Another common hallucination is saying `StrictMode` or `useEffect` is deprecated. It isn't.

---

## Exit ticket (draft answers)
1. **One thing the agent did that I did not ask for:** with the vague prompt it added a *priority* field with colour coding and chose plain HTML instead of a framework.
2. **Prompt rule that helped most:** **Constraints**. Stack, the 80-character limit, the created date and "≤ 5 files" turned an app built on guesses into one that can be checked. **Steps** ("show me a plan first") came second, because a wrong idea got caught before any code was written.

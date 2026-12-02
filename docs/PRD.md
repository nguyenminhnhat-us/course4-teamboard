# PRD – Team Board  (v1.1)

> Written for **humans and coding agents**. Keep it short, specific and testable.
> Update it whenever scope changes. Sources: `docs/problem-statement.md`, `docs/prd-interview.md`.
> v1.1: decisions from the PRD interview applied (🟡 answers still to be confirmed by the team).

## 1. Goal
Help **4–5 person course-project teams** (first users: the ~8 teams in our Course 4 class) know who is doing what and by when, so they **find out early when a task is late** instead of the night before a deadline.

Success (week 9): at least 3 teams in our class use the board for 2 weeks, and every leader can say who is late in < 10 seconds.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Guest | not signed in | see the sign-in / sign-up pages only |
| Member | signed in, belongs to one or more teams | create, edit and move any task in their team; delete tasks **they created** |
| Team leader | the member who created the team | everything a Member can do + delete any task + invite / remove members |

> v1 scaffold (Session 2) has **no accounts yet**: everyone using the app acts as a single Member. Accounts arrive with US-04.

## 3. User stories & acceptance criteria
MoSCoW: **M**ust / **S**hould / **C**ould / **W**on't (this course).

### US-01 (Must) – Manage tasks (CRUD)
**As a** member, **I want** to create, view, edit and delete tasks, **so that** the team's work is written down in one place instead of in chat.

- **Given** I am on the board, **when** I submit a task with title "Write PRD draft", **then** it appears in *To do* and is still there after I reload the page.
- **Given** the title is empty or only spaces, **when** I submit, **then** I see "Title is required" and no task is created.
- **Given** the title is longer than 80 characters, **when** I submit, **then** the API returns `400` with `{ "error": "..." }` and no task is created.
- **Given** a task exists, **when** I change its title and save, **then** the new title is shown and returned by `GET /api/tasks/:id`.
- **Given** a task exists, **when** I click Delete and confirm, **then** it disappears from the list and `GET /api/tasks/:id` returns `404`.

### US-02 (Must) – Move tasks between statuses
**As a** member, **I want** to move a task between *To do*, *Doing* and *Done*, **so that** everyone can see progress at a glance.

- **Given** a task is in *To do*, **when** I choose "Doing", **then** it is shown under *Doing* and the change survives a reload.
- **Given** I send a status other than `todo`, `doing` or `done`, **when** the API receives it, **then** it returns `400` and the task is unchanged.
- **Given** a task can be moved with the keyboard only (Tab + Enter/Space), **when** I use no mouse, **then** I can still change its status.

### US-03 (Must) – Owner and deadline
**As a** team leader, **I want** to give each task an owner and a due date, **so that** it is clear who is responsible and by when.

- **Given** I create a task with assignee "Lan" and due date 2026-12-15, **when** I view the board, **then** the card shows "Lan" and "15/12/2026".
- **Given** a task's due date is before today and its status is not *Done*, **when** I view the board, **then** the card is marked "Overdue".
- **Given** the due date is not a valid date, **when** I submit, **then** the API returns `400` and nothing is saved.

### US-04 (Must) – Accounts and teams
**As a** student, **I want** to sign up, create a team and invite teammates with a link, **so that** only my team sees our tasks.

- **Given** I sign up with an email and a password of at least 8 characters, **when** I submit, **then** an account is created and the password is stored only as a hash.
- **Given** I am a member of team A, **when** I request a task of team B by id, **then** the API returns `404` (not the task).
- **Given** I open a valid invite link while signed in, **when** I accept, **then** I am added to the team and see its board.
- **Given** I am a member but not the leader, **when** I try to delete a task created by someone else, **then** the API returns `403` and the task still exists.
- **Given** I am in two teams, **when** I switch team, **then** I only see the board of the selected team.

### US-05 (Must) – "My tasks" view
**As a** member, **I want** a list of only my tasks sorted by due date, **so that** I know what to do next.

- **Given** I am assigned 3 tasks and teammates have 5, **when** I open "My tasks", **then** I see exactly my 3 tasks.
- **Given** my tasks have different due dates, **when** I open "My tasks", **then** the earliest due date is first and tasks without a date come last.

### US-06 (Should) – Weekly progress report
**As a** team leader, **I want** to export a summary of what was done this week, **so that** I can paste it into the LMS for the instructor.
- **Given** 4 tasks were moved to *Done* in the last 7 days, **when** I click "Export weekly report", **then** I download a Markdown file listing those 4 tasks with their owners.
- **Given** no task was finished in the last 7 days, **when** I export, **then** the file says "No tasks completed this week".

### Could
- US-07 Comments on a task.
- US-08 Filter the board by assignee.

### Won't (this course)
- Email / Zalo / push notifications, real-time collaboration, file attachments, mobile app.

## 4. Data model (first version)
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| Task | id, title (≤ 80), description (≤ 1000, optional), assignee (text, optional), status (`todo`/`doing`/`done`), dueDate (optional), createdAt, updatedAt | n–1 Team (from US-04) |
| User *(US-04)* | id, email, passwordHash, name, createdAt | n–n Team |
| Team *(US-04)* | id, name, inviteCode, leaderId, createdAt | 1–n Task |

In v1, `assignee` is free text. When US-04 lands it becomes `assigneeId → User` (exactly one owner or none), and Task gets `createdById → User` (needed for the delete rule).

## 5. Main screens / flow
1. Sign up / sign in *(US-04)*
2. Team board: 3 columns, "New task" form, edit / delete on each card, overdue cards highlighted
3. Invite page *(US-04)*
4. My tasks *(US-05)*

**Demo Day flow (must be polished first):** leader opens the board → sees who is overdue (US-03) → a member opens *My tasks* (US-05) → moves a task to Done (US-02).

## 6. Non-functional requirements
- The board shows 100 tasks in < 1 s on localhost.
- All request bodies are validated on the server; errors are `{ "error": "<message>" }` with status 400/404.
- Passwords hashed with bcrypt; users can only read/edit their own team's data (checked on the server).
- Usable on a 375 px wide phone screen and with the keyboard only.

## 7. Out of scope
Notifications (email/Zalo/push), real-time sync, file uploads, Google sign-in, multiple boards per team, custom columns, labels/tags, multiple assignees, sub-tasks, time tracking, native mobile app, payments.

## 8. Constraints
- Stack: React + Vite + TS, Node + Express + TS, Prisma (SQLite locally → PostgreSQL in Session 9), zod, npm workspaces.
- About 7 weeks of part-time work by 4–5 students.
- Free tiers only; no paid APIs.
- **Cut order if we are late:** (1) US-06 weekly report → (2) invite link (the leader adds members by email instead) → (3) task descriptions.

## 9. Open questions
- Do students outside our team have the same pain? Ask 5 of them (see `docs/prd-interview.md`).
- What format does the instructor want for the weekly report?

Resolved in the interview: one assignee per task · delete = creator or leader · one board per team · email + password sign-in.

# PRD interview – Session 2, Part A

> **Simulated interview.** Claude Code played the PM *and* proposed the team's answers, based on `docs/problem-statement.md`.
> Every answer marked 🟡 is an **assumption the team must confirm or change**. Change ✅ when confirmed.
> Decisions from this interview are already applied to `docs/PRD.md` (v1.1).

Prompt used:
```
Read docs/problem-statement.md.
Act as a senior product manager. Interview us to write a PRD for this product.
Ask ONE question at a time, max 10 questions, starting with the most important unknowns.
Do not propose features until you understand the users and their pain.
```

---

### Q1 – Who is the very first user you will put this in front of?
**PM:** "Students" is too broad. Which group will actually use it in week 9?

🟡 **Team:** The project teams in our own Course 4 class: about 8 teams of 4–5 students. We can watch them use it and ask them directly.

**→ Decision:** The primary user is a *course-project team in our class*. Success is measured with them.

### Q2 – What do they do today, and where exactly does it break?
**PM:** What tools do they use now? When does it go wrong?

🟡 **Team:** A Zalo group for everything, and sometimes a shared Google Sheet. The sheet goes stale after a week because nobody updates it. In Zalo, assignments get buried under chat. Problems show up 1–2 days before a deadline, when the leader finds that a task was never started.

**→ Decision:** The core pain is *not knowing early that something is late*. The **due date + Overdue** (US-03) and **My tasks** (US-05) features address it directly, so they stay Must.

### Q3 – Why doesn't a free tool like Trello or Notion solve this?
**PM:** What would make them pick your app instead?

🟡 **Team:** Setting them up takes too long, they are in English, and most features are unused. Students want to open a link, see their own tasks and the overdue ones, and leave.

**→ Decision:** Keep it **simple**: one board per team, no custom columns, no labels. This goes into *Out of scope*.

### Q4 – Can a task have more than one owner?
🟡 **Team:** No. If two people share work, they split it into two tasks. One owner keeps responsibility clear.

**→ Decision:** Exactly **one assignee** per task (or none).

### Q5 – Who is allowed to delete a task?
**PM:** In student teams, accidental or "silent" deletes cause conflict. Who should be able to delete?

🟡 **Team:** Only the person who created the task, or the team leader. Anyone in the team can edit it or move its status.

**→ Decision:** Added to US-04 as an acceptance criterion (enforced once accounts exist).

### Q6 – How many teams or boards does one student belong to?
🟡 **Team:** Usually 1–2 teams per semester. One board per team is enough.

**→ Decision:** One board per team. A user can be in several teams and switches between them. Multiple boards per team is *Out of scope*.

### Q7 – How do people sign in?
**PM:** Email + password, Google, or a student ID?

🟡 **Team:** Email + password is fine for the course. Google sign-in would be nice, but it adds OAuth setup and risk.

**→ Decision:** Email + password (US-04). Google sign-in stays *Out of scope*.

### Q8 – What does the instructor need from the team each week?
🟡 **Team:** A short progress update on the LMS: what was done and who did it. Today the leader writes it by hand.

**→ Decision:** US-06 (weekly report export, as Markdown to paste into the LMS) stays **Should**. It is the first thing we cut if we are late.

### Q9 – What is the one moment that must work on Demo Day?
🟡 **Team:** The leader opens the board and immediately sees who is late. Then a member opens *My tasks* and moves a task to Done.

**→ Decision:** The demo flow is US-03 → US-05 → US-02. These must be polished first.

### Q10 – If you are two weeks late in week 6, what do you cut?
🟡 **Team:** In order: (1) US-06 weekly report, (2) the invite link (the leader adds members by email instead), (3) descriptions on tasks.

**→ Decision:** This cut order is recorded in PRD §8 Constraints.

---

## Summary of scope decisions
| Story | Priority | Changed by interview? |
|-------|----------|-----------------------|
| US-01 Task CRUD | Must | – |
| US-02 Move status | Must | – (part of the demo flow) |
| US-03 Owner + due date + Overdue | Must | confirmed: addresses the main pain (Q2) |
| US-04 Accounts + teams | Must | + delete permission rule (Q5), email+password only (Q7) |
| US-05 My tasks | Must | confirmed (Q2, Q9) |
| US-06 Weekly report | Should | first to cut (Q8, Q10) |
| Comments, filter by assignee | Could | – |

## To validate with real users (before Session 3)
- [ ] Ask **5 students from other teams** Q2 and Q3. Do their answers match ours?
- [ ] Ask the instructor about the weekly report format (Q8).

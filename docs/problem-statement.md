# Problem Statement – <Team name>

> DRAFT for M0. Replace the placeholders, then commit to the team repo as `docs/problem-statement.md`.
> The problem below is only an example. Change it to the problem your team picks from the Project Brief.

## Team
| Name | Student ID | Starting role |
|------|-----------|---------------|
|      |           | Product/Spec owner |
|      |           | Tech lead |
|      |           | QA/Test lead |
|      |           | Security & DevOps lead |
|      |           | Reviewer (5th member) |

## 1. Who is the user?
Second- and third-year university students working in **4–5 person course-project teams** (e.g. at FPT University), who split work over Zalo/Messenger.

## 2. What is their pain?
Tasks are assigned in long group chats. Messages get buried, nobody knows who is doing what, and deadline work piles up the night before. The team leader spends time chasing people and rewriting to-do lists by hand. _Evidence: add notes from 5 students you asked._

## 3. Proposed solution
A web app where a team creates a project, splits it into tasks with an owner and a deadline, and moves them through *To do → Doing → Done*. Each member sees "my tasks this week", and the leader sees a progress view and can export it as a weekly report for the instructor.

## 4. Why now / why us?
Every member of this team is living this pain in this course. The Team Board from Lab 01 is already a working prototype. Over 9 weeks we can add accounts, teams and deadlines, and then continue the app in EXE101 as a product for student clubs.

## 5. First guess at the main user flow
1. Sign up and create a team
2. Invite members with a link
3. Create tasks (title, owner, deadline)
4. Members update the status
5. The leader views progress and exports a weekly report

## 6. Risks and open questions
- Will students leave Zalo for another tool? We need to test whether reminders are enough to make them switch.
- Is a Zalo/Messenger notification integration possible on free tiers?
- There are many competitors (Trello, Notion). What makes ours specific to student teams?

import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { prisma } from '../db';

const app = createApp();

beforeEach(async () => {
  await prisma.task.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

async function createTask(body: { title: string; assignee?: string; dueDate?: string; status?: string }) {
  const res = await request(app).post('/api/tasks').send(body);
  expect(res.status).toBe(201);
}

const myTasks = (assignee?: string) => {
  const req = request(app).get('/api/tasks/my-tasks');
  return assignee === undefined ? req : req.query({ assignee });
};
const titles = (body: { title: string }[]) => body.map((t) => t.title);

describe('GET /api/tasks/my-tasks (US-05)', () => {
  it('returns exactly my 3 tasks when teammates have 5', async () => {
    for (const t of ['Mine 1', 'Mine 2', 'Mine 3']) await createTask({ title: t, assignee: 'Lan' });
    for (const t of ['Hà 1', 'Hà 2', 'Minh 1', 'Minh 2']) await createTask({ title: t, assignee: t.split(' ')[0] });
    await createTask({ title: 'Nobody' });

    const res = await myTasks('Lan');

    expect(res.status).toBe(200);
    expect(titles(res.body).sort()).toEqual(['Mine 1', 'Mine 2', 'Mine 3']);
  });

  it('matches the name ignoring case and surrounding spaces, but not other names that contain it', async () => {
    await createTask({ title: 'mine', assignee: 'Lan' });
    await createTask({ title: 'not mine', assignee: 'Lan Anh' });
    await createTask({ title: 'vietnamese', assignee: 'Đức' });

    expect(titles((await myTasks('  LAN ')).body)).toEqual(['mine']);
    expect(titles((await myTasks('đức')).body)).toEqual(['vietnamese']);
  });

  it('sorts by due date, earliest first, tasks without a date last', async () => {
    await createTask({ title: 'no date (older)', assignee: 'Lan' });
    await createTask({ title: 'Dec 20', assignee: 'Lan', dueDate: '2026-12-20' });
    await createTask({ title: 'Dec 10', assignee: 'Lan', dueDate: '2026-12-10' });
    await createTask({ title: 'no date (newer)', assignee: 'Lan' });
    await createTask({ title: 'Nov 30', assignee: 'Lan', dueDate: '2026-11-30' });

    const res = await myTasks('Lan');

    expect(titles(res.body)).toEqual(['Nov 30', 'Dec 10', 'Dec 20', 'no date (older)', 'no date (newer)']);
    expect(res.body[0].dueDate).toBe('2026-11-30');
  });

  it('includes my Done tasks (AC: "exactly my tasks")', async () => {
    await createTask({ title: 'finished', assignee: 'Lan', status: 'done' });
    expect(titles((await myTasks('Lan')).body)).toEqual(['finished']);
  });

  it.each([[undefined], ['   ']])('returns 400 "Assignee is required" for %j', async (assignee) => {
    const res = await myTasks(assignee);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Assignee is required' });
  });

  it('returns 200 and an empty list for a name with no tasks', async () => {
    const res = await myTasks('Nobody');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

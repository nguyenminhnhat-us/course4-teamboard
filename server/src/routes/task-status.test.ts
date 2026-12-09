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

async function createTask() {
  const res = await request(app)
    .post('/api/tasks')
    .send({ title: 'Write PRD draft', assignee: 'Lan', dueDate: '2026-12-15' });
  expect(res.status).toBe(201);
  return res.body as { id: number };
}

describe('PATCH /api/tasks/:id/status (US-02)', () => {
  it('moves a task to doing and the change survives a reload', async () => {
    const task = await createTask();
    const res = await request(app).patch(`/api/tasks/${task.id}/status`).send({ status: 'doing' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('doing');
    expect((await request(app).get(`/api/tasks/${task.id}`)).body.status).toBe('doing');
  });

  it('changes only the status, never the other fields', async () => {
    const task = await createTask();
    // A teammate renames the task in another tab…
    await request(app).put(`/api/tasks/${task.id}`).send({ title: 'Renamed by Lan', assignee: 'Lan', dueDate: '2026-12-15' });
    // …then this tab moves it: the rename must survive.
    const res = await request(app).patch(`/api/tasks/${task.id}/status`).send({ status: 'done' });
    expect(res.body).toMatchObject({ title: 'Renamed by Lan', assignee: 'Lan', dueDate: '2026-12-15', status: 'done' });
  });

  it.each([[{ status: 'archived' }], [{ status: '' }], [{ status: null }], [{}]])(
    'rejects %j with 400 and leaves the task unchanged',
    async (body) => {
      const task = await createTask();
      const res = await request(app).patch(`/api/tasks/${task.id}/status`).send(body);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'Status must be one of: todo, doing, done' });
      expect((await request(app).get(`/api/tasks/${task.id}`)).body.status).toBe('todo');
    },
  );

  it('returns 404 for a missing task and 400 for an invalid id', async () => {
    const missing = await request(app).patch('/api/tasks/99999/status').send({ status: 'done' });
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({ error: 'Task not found' });
    expect((await request(app).patch('/api/tasks/abc/status').send({ status: 'done' })).status).toBe(400);
  });
});

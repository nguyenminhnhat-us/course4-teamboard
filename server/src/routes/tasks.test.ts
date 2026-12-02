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

async function createTask(body: object = { title: 'Write PRD draft' }) {
  const res = await request(app).post('/api/tasks').send(body);
  expect(res.status).toBe(201);
  return res.body;
}

describe('POST /api/tasks', () => {
  it('creates a task with defaults (US-01)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: '  Write PRD draft  ', assignee: 'Lan', dueDate: '2026-12-15' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: 'Write PRD draft',
      assignee: 'Lan',
      status: 'todo',
      description: null,
      dueDate: '2026-12-15',
    });
    expect(typeof res.body.id).toBe('number');
  });

  it.each([
    [{}, 'Title is required'],
    [{ title: '   ' }, 'Title is required'],
    [{ title: 'a'.repeat(81) }, 'Title must be at most 80 characters'],
    [{ title: 'x', status: 'archived' }, 'Status must be one of: todo, doing, done'],
    [{ title: 'x', dueDate: '2026-02-30' }, 'Due date is not a valid date'],
    [{ title: 'x', dueDate: '15/12/2026' }, 'Due date must be in YYYY-MM-DD format'],
  ])('rejects %j with 400', async (body, message) => {
    const res = await request(app).post('/api/tasks').send(body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: message });
    expect(await prisma.task.count()).toBe(0);
  });

  it('accepts a title of exactly 80 characters', async () => {
    await createTask({ title: 'a'.repeat(80) });
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Request body is not valid JSON' });
  });
});

describe('GET /api/tasks', () => {
  it('lists tasks in creation order', async () => {
    await createTask({ title: 'First' });
    await createTask({ title: 'Second' });
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(200);
    expect(res.body.map((t: { title: string }) => t.title)).toEqual(['First', 'Second']);
  });

  it('gets one task, 404 if missing, 400 if id is invalid', async () => {
    const task = await createTask();
    expect((await request(app).get(`/api/tasks/${task.id}`)).body.title).toBe('Write PRD draft');
    expect((await request(app).get('/api/tasks/99999')).status).toBe(404);
    expect((await request(app).get('/api/tasks/abc')).status).toBe(400);
  });
});

describe('PUT /api/tasks/:id', () => {
  it('updates title and status (US-01, US-02)', async () => {
    const task = await createTask();
    const res = await request(app)
      .put(`/api/tasks/${task.id}`)
      .send({ title: 'Write PRD v2', status: 'doing' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: 'Write PRD v2', status: 'doing' });
    expect((await request(app).get(`/api/tasks/${task.id}`)).body.status).toBe('doing');
  });

  it('clears optional fields when sent as empty', async () => {
    const task = await createTask({ title: 'x', assignee: 'Lan', dueDate: '2026-12-15' });
    const res = await request(app).put(`/api/tasks/${task.id}`).send({ title: 'x', assignee: '', dueDate: '' });
    expect(res.body).toMatchObject({ assignee: null, dueDate: null });
  });

  it('rejects an invalid status and leaves the task unchanged', async () => {
    const task = await createTask();
    const res = await request(app).put(`/api/tasks/${task.id}`).send({ title: 'x', status: 'blocked' });
    expect(res.status).toBe(400);
    expect((await request(app).get(`/api/tasks/${task.id}`)).body.status).toBe('todo');
  });

  it('returns 404 for a missing task', async () => {
    const res = await request(app).put('/api/tasks/99999').send({ title: 'x' });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Task not found' });
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes a task, then GET returns 404', async () => {
    const task = await createTask();
    expect((await request(app).delete(`/api/tasks/${task.id}`)).status).toBe(204);
    expect((await request(app).get(`/api/tasks/${task.id}`)).status).toBe(404);
    expect((await request(app).delete(`/api/tasks/${task.id}`)).status).toBe(404);
  });
});

describe('unknown API routes', () => {
  it('returns 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });
});

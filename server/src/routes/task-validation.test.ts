// Gaps found by mutation testing in Session 4 (each test failed against the mutant, passes on the real code).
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

describe('field limits (PRD §4 data model)', () => {
  it('accepts an assignee of 40 characters and rejects 41', async () => {
    expect((await request(app).post('/api/tasks').send({ title: 'x', assignee: 'a'.repeat(40) })).status).toBe(201);
    const res = await request(app).post('/api/tasks').send({ title: 'x', assignee: 'a'.repeat(41) });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Assignee must be at most 40 characters' });
  });

  it('accepts a description of 1000 characters and rejects 1001', async () => {
    expect((await request(app).post('/api/tasks').send({ title: 'x', description: 'd'.repeat(1000) })).status).toBe(201);
    const res = await request(app).post('/api/tasks').send({ title: 'x', description: 'd'.repeat(1001) });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Description must be at most 1000 characters' });
  });
});

describe('id parameter', () => {
  it.each(['0', '-1', '1.5', 'abc'])('returns 400 "Invalid id" for /api/tasks/%s', async (id) => {
    for (const res of [
      await request(app).get(`/api/tasks/${id}`),
      await request(app).put(`/api/tasks/${id}`).send({ title: 'x' }),
      await request(app).delete(`/api/tasks/${id}`),
    ]) {
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'Invalid id' });
    }
  });
});

describe('PUT validation', () => {
  it('rejects an invalid due date and keeps the old one (US-03)', async () => {
    const { body: task } = await request(app).post('/api/tasks').send({ title: 'x', dueDate: '2026-12-15' });
    const res = await request(app).put(`/api/tasks/${task.id}`).send({ title: 'x', dueDate: '2026-13-01' });
    expect(res.status).toBe(400);
    expect((await request(app).get(`/api/tasks/${task.id}`)).body.dueDate).toBe('2026-12-15');
  });
});

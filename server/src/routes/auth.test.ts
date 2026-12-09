// US-04 (slice 1: sign up) acceptance tests – written BEFORE the implementation (TDD).
// AC: "Given I sign up with an email and a password of at least 8 characters, when I submit,
//      then an account is created and the password is stored only as a hash."
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { prisma } from '../db';

const app = createApp();
const valid = { email: 'lan@example.com', password: 'correct-horse', name: 'Lan' };
const signup = (body: object) => request(app).post('/api/auth/signup').send(body);

beforeEach(async () => {
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/auth/signup (US-04)', () => {
  it('creates an account and returns it without any password field', async () => {
    const res = await signup(valid);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(Number),
      email: 'lan@example.com',
      name: 'Lan',
      createdAt: expect.any(String),
    });
    expect(await prisma.user.count()).toBe(1);
  });

  it('stores the password only as a bcrypt hash, salted per user', async () => {
    await signup(valid);
    await signup({ ...valid, email: 'ha@example.com', name: 'Hà' });

    const users = await prisma.user.findMany({ orderBy: { id: 'asc' } });
    for (const u of users) {
      expect(u.passwordHash).not.toContain(valid.password);
      expect(u.passwordHash).toMatch(/^\$2[aby]\$\d{2}\$.{53}$/);
    }
    expect(users[0].passwordHash).not.toBe(users[1].passwordHash); // same password, different salt
  });

  it('accepts exactly 8 characters and rejects 7', async () => {
    const short = await signup({ ...valid, password: '1234567' });
    expect(short.status).toBe(400);
    expect(short.body).toEqual({ error: 'Password must be at least 8 characters' });
    expect(await prisma.user.count()).toBe(0);

    expect((await signup({ ...valid, password: '12345678' })).status).toBe(201);
  });

  it('rejects passwords longer than 72 characters (bcrypt ignores the rest)', async () => {
    const res = await signup({ ...valid, password: 'a'.repeat(73) });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Password must be at most 72 characters' });
  });

  it('normalises the email (trim + lower case)', async () => {
    const res = await signup({ ...valid, email: '  Lan@Example.COM ' });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe('lan@example.com');
  });

  it('returns 409 when the email is already registered, in any letter case', async () => {
    await signup(valid);
    const res = await signup({ ...valid, email: 'LAN@example.com', name: 'Someone else' });
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'Email is already registered' });
    expect(await prisma.user.count()).toBe(1);
  });

  it.each([
    [{ ...valid, email: 'not-an-email' }, 'Email is not valid'],
    [{ ...valid, email: undefined }, 'Email is required'],
    [{ ...valid, name: '   ' }, 'Name is required'],
    [{ ...valid, password: undefined }, 'Password is required'],
  ])('rejects %j with 400', async (body, message) => {
    const res = await signup(body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: message });
    expect(await prisma.user.count()).toBe(0);
  });
});

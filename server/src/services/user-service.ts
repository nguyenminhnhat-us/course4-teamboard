import { Prisma, type User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '../db';
import type { SignupInput } from '../schemas/auth';

const BCRYPT_COST = 10;

/** Public shape of a user – never includes the password hash. */
export function toUserDto(user: User) {
  return { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt.toISOString() };
}

/** Returns null when the email is already registered. */
export async function createUser(input: SignupInput) {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
  try {
    const user = await prisma.user.create({ data: { email: input.email, name: input.name, passwordHash } });
    return toUserDto(user);
  } catch (err) {
    // Unique constraint on email (also covers two sign-ups racing each other).
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') return null;
    throw err;
  }
}

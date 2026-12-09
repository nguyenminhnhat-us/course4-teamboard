import { Router } from 'express';
import { signupSchema } from '../schemas/auth';
import * as users from '../services/user-service';
import { HttpError } from '../middleware/errors';

export const authRouter = Router();

authRouter.post('/signup', async (req, res) => {
  const result = signupSchema.safeParse(req.body ?? {});
  if (!result.success) throw new HttpError(400, result.error.issues[0].message);
  const user = await users.createUser(result.data);
  if (!user) throw new HttpError(409, 'Email is already registered');
  res.status(201).json(user);
});

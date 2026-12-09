import { z } from 'zod';

export const signupSchema = z.object({
  email: z
    .string({ required_error: 'Email is required', invalid_type_error: 'Email is not valid' })
    .trim()
    .toLowerCase()
    .min(1, 'Email is required')
    .email('Email is not valid'),
  // bcrypt only uses the first 72 bytes, so longer passwords would be silently truncated.
  password: z
    .string({ required_error: 'Password is required', invalid_type_error: 'Password must be text' })
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
  name: z
    .string({ required_error: 'Name is required', invalid_type_error: 'Name must be text' })
    .trim()
    .min(1, 'Name is required')
    .max(40, 'Name must be at most 40 characters'),
});

export type SignupInput = z.infer<typeof signupSchema>;

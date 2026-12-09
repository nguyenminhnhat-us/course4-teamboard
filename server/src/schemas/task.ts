import { z } from 'zod';

export const TASK_STATUSES = ['todo', 'doing', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

/** Optional text field: trims, and turns "" into null so it can be cleared. */
const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be at most ${max} characters`)
    .nullish()
    .transform((v) => (v ? v : null));

/** "YYYY-MM-DD" → Date at UTC midnight; null/"" clears the date. */
const dueDate = z.preprocess(
  (v) => (v === '' || v === undefined ? null : v),
  z
    .string({ invalid_type_error: 'Due date must be in YYYY-MM-DD format' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format')
    .refine((s) => {
      const d = new Date(`${s}T00:00:00Z`);
      return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
    }, 'Due date is not a valid date')
    .transform((s) => new Date(`${s}T00:00:00Z`))
    .nullable(),
);

const status = z.enum(TASK_STATUSES, {
  errorMap: () => ({ message: 'Status must be one of: todo, doing, done' }),
});

export const taskInputSchema = z.object({
  title: z
    .string({ required_error: 'Title is required', invalid_type_error: 'Title must be text' })
    .trim()
    .min(1, 'Title is required')
    .max(80, 'Title must be at most 80 characters'),
  description: optionalText(1000, 'Description'),
  assignee: optionalText(40, 'Assignee'),
  status: status.default('todo'),
  dueDate,
});

export type TaskInput = z.infer<typeof taskInputSchema>;

/** Query of GET /api/tasks/my-tasks (US-05). Until accounts exist (US-04) "me" is an assignee name. */
export const myTasksQuerySchema = z.object({
  assignee: z
    .string({ required_error: 'Assignee is required', invalid_type_error: 'Assignee must be a single name' })
    .trim()
    .min(1, 'Assignee is required')
    .max(40, 'Assignee must be at most 40 characters'),
});

/** Body of PATCH /api/tasks/:id/status – changes only the status (US-02). */
export const statusUpdateSchema = z.object({ status });

export const idParamSchema = z.object({
  id: z.coerce.number({ invalid_type_error: 'Invalid id' }).int('Invalid id').positive('Invalid id'),
});

import { Router } from 'express';
import { idParamSchema, myTasksQuerySchema, statusUpdateSchema, taskInputSchema } from '../schemas/task';
import * as tasks from '../services/task-service';
import { HttpError } from '../middleware/errors';

export const tasksRouter = Router();

function parseId(params: unknown): number {
  const result = idParamSchema.safeParse(params);
  if (!result.success) throw new HttpError(400, 'Invalid id');
  return result.data.id;
}

function parseBody(body: unknown) {
  const result = taskInputSchema.safeParse(body ?? {});
  if (!result.success) throw new HttpError(400, result.error.issues[0].message);
  return result.data;
}

tasksRouter.get('/', async (_req, res) => {
  res.json(await tasks.listTasks());
});

// Must be registered before '/:id', otherwise "my-tasks" is parsed as an id.
tasksRouter.get('/my-tasks', async (req, res) => {
  const result = myTasksQuerySchema.safeParse(req.query);
  if (!result.success) throw new HttpError(400, result.error.issues[0].message);
  res.json(await tasks.listMyTasks(result.data.assignee));
});

tasksRouter.get('/:id', async (req, res) => {
  const task = await tasks.getTask(parseId(req.params));
  if (!task) throw new HttpError(404, 'Task not found');
  res.json(task);
});

tasksRouter.post('/', async (req, res) => {
  const task = await tasks.createTask(parseBody(req.body));
  res.status(201).json(task);
});

tasksRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params);
  const task = await tasks.updateTask(id, parseBody(req.body));
  if (!task) throw new HttpError(404, 'Task not found');
  res.json(task);
});

tasksRouter.patch('/:id/status', async (req, res) => {
  const id = parseId(req.params);
  const result = statusUpdateSchema.safeParse(req.body ?? {});
  if (!result.success) throw new HttpError(400, result.error.issues[0].message);
  const task = await tasks.setTaskStatus(id, result.data.status);
  if (!task) throw new HttpError(404, 'Task not found');
  res.json(task);
});

tasksRouter.delete('/:id', async (req, res) => {
  const deleted = await tasks.deleteTask(parseId(req.params));
  if (!deleted) throw new HttpError(404, 'Task not found');
  res.status(204).end();
});

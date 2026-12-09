import express from 'express';
import { tasksRouter } from './routes/tasks';
import { authRouter } from './routes/auth';
import { errorHandler, notFound } from './middleware/errors';

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api/tasks', tasksRouter);
  app.use('/api/auth', authRouter);

  app.use('/api', notFound);
  app.use(errorHandler);
  return app;
}

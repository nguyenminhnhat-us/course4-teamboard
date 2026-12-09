import type { Task } from '@prisma/client';
import { prisma } from '../db';
import type { TaskInput, TaskStatus } from '../schemas/task';

/** Shape returned by the API: dueDate as "YYYY-MM-DD" (or null), timestamps as ISO strings. */
export function toDto(task: Task) {
  return {
    ...task,
    dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export async function listTasks() {
  const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'asc' } });
  return tasks.map(toDto);
}

export async function getTask(id: number) {
  const task = await prisma.task.findUnique({ where: { id } });
  return task ? toDto(task) : null;
}

export async function createTask(input: TaskInput) {
  return toDto(await prisma.task.create({ data: input }));
}

/** Returns null when the task does not exist. */
export async function updateTask(id: number, input: TaskInput) {
  const exists = await prisma.task.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return null;
  return toDto(await prisma.task.update({ where: { id }, data: input }));
}

/** Changes only the status, so a move never overwrites other fields. Returns null when the task does not exist. */
export async function setTaskStatus(id: number, status: TaskStatus) {
  const exists = await prisma.task.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return null;
  return toDto(await prisma.task.update({ where: { id }, data: { status } }));
}

/** Returns false when the task does not exist. */
export async function deleteTask(id: number) {
  const { count } = await prisma.task.deleteMany({ where: { id } });
  return count > 0;
}

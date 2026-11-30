import { STATUSES, type Task } from './types';

const KEY = 'team-board.tasks.v1';
const validStatus = new Set<string>(STATUSES.map((s) => s.key));

function isTask(x: unknown): x is Task {
  if (typeof x !== 'object' || x === null) return false;
  const t = x as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.createdAt === 'string' &&
    typeof t.status === 'string' &&
    validStatus.has(t.status) &&
    (t.assignee === undefined || typeof t.assignee === 'string')
  );
}

/** Loads tasks; ignores corrupt JSON or malformed entries instead of crashing. */
export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isTask) : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  } catch {
    // Storage full or blocked (e.g. private mode): keep working in memory.
  }
}

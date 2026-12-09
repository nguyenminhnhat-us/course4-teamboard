export type TaskStatus = 'todo' | 'doing' | 'done';

export const STATUSES: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'To do' },
  { key: 'doing', label: 'Doing' },
  { key: 'done', label: 'Done' },
];

export interface Task {
  id: number;
  title: string;
  description: string | null;
  assignee: string | null;
  status: TaskStatus;
  dueDate: string | null; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  assignee?: string;
  status: TaskStatus;
  dueDate?: string; // YYYY-MM-DD or ""
}

export class ApiError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/tasks${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is it running?');
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(body?.error ?? `Request failed (${res.status})`);
  return body as T;
}

export const tasksApi = {
  list: () => request<Task[]>(''),
  create: (input: TaskInput) => request<Task>('', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: TaskInput) =>
    request<Task>(`/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  /** Changes only the status (US-02), so a move never overwrites a teammate's edit. */
  setStatus: (id: number, status: TaskStatus) =>
    request<Task>(`/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  remove: (id: number) => request<void>(`/${id}`, { method: 'DELETE' }),
  /** US-05: tasks of one assignee, earliest due date first, undated last. */
  myTasks: (assignee: string) => request<Task[]>(`/my-tasks?assignee=${encodeURIComponent(assignee)}`),
};

/** The full input needed for PUT, built from an existing task plus changes. */
export function toInput(task: Task, changes: Partial<TaskInput> = {}): TaskInput {
  return {
    title: task.title,
    description: task.description ?? '',
    assignee: task.assignee ?? '',
    status: task.status,
    dueDate: task.dueDate ?? '',
    ...changes,
  };
}

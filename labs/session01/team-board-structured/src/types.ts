export type Status = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  assignee?: string;
  status: Status;
  createdAt: string; // ISO date string
}

export const STATUSES: { key: Status; label: string }[] = [
  { key: 'todo', label: 'To do' },
  { key: 'doing', label: 'Doing' },
  { key: 'done', label: 'Done' },
];

export const MAX_TITLE = 80;

/** Returns an error message, or null when the title is valid. */
export function validateTitle(raw: string): string | null {
  const title = raw.trim();
  if (title.length === 0) return 'Title is required.';
  if (title.length > MAX_TITLE) return `Title must be at most ${MAX_TITLE} characters (now ${title.length}).`;
  return null;
}

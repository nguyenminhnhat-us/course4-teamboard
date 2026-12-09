import { useEffect, useState } from 'react';
import { STATUSES, tasksApi, type Task } from '../api/tasks';
import { formatDate, isOverdue } from '../dates';

const STORAGE_KEY = 'teamboard.me';

interface Props {
  /** The board's tasks: used for the name list, and to refresh when the board changes. */
  tasks: Task[];
}

/**
 * US-05 "My tasks". Until accounts exist (US-04) the member picks who they are from the
 * assignees on the board; the choice is remembered in localStorage.
 */
export function MyTasks({ tasks }: Props) {
  const [me, setMe] = useState(() => localStorage.getItem(STORAGE_KEY) ?? '');
  const [items, setItems] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);

  const names = [...new Set(tasks.map((t) => t.assignee).filter((a): a is string => !!a))].sort((a, b) =>
    a.localeCompare(b),
  );

  useEffect(() => {
    if (!me) return;
    let cancelled = false;
    tasksApi
      .myTasks(me)
      .then((result) => {
        if (cancelled) return;
        setItems(result);
        setError(null);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [me, tasks]);

  function choose(name: string) {
    setMe(name);
    if (name) localStorage.setItem(STORAGE_KEY, name);
    else localStorage.removeItem(STORAGE_KEY);
  }

  const statusLabel = (key: string) => STATUSES.find((s) => s.key === key)?.label ?? key;

  return (
    <section className="panel my-tasks" aria-labelledby="my-tasks-title">
      <h2 id="my-tasks-title">My tasks</h2>
      <label className="inline">
        I am
        <select value={me} onChange={(e) => choose(e.target.value)}>
          <option value="">— choose your name —</option>
          {me && !names.includes(me) && <option value={me}>{me}</option>}
          {names.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {me && !error && items.length === 0 && <p className="empty">No tasks assigned to {me}.</p>}
      {me && items.length > 0 && (
        <ol className="my-list">
          {items.map((t) => (
            <li key={t.id} className={isOverdue(t) ? 'overdue' : undefined}>
              <span className="card-title">{t.title}</span>
              <span className="meta">
                <span>{statusLabel(t.status)}</span>
                <span>{t.dueDate ? `Due ${formatDate(t.dueDate)}` : 'No due date'}</span>
                {isOverdue(t) && <span className="badge">Overdue</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

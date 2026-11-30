import { useEffect, useState, type FormEvent } from 'react';
import { MAX_TITLE, STATUSES, validateTitle, type Status, type Task } from './types';
import { loadTasks, saveTasks } from './storage';

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => saveTasks(tasks), [tasks]);

  function addTask(e: FormEvent) {
    e.preventDefault();
    const err = validateTitle(title);
    setError(err);
    if (err) return;
    const task: Task = {
      id: newId(),
      title: title.trim(),
      assignee: assignee.trim() || undefined,
      status: 'todo',
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [...prev, task]);
    setTitle('');
    setAssignee('');
  }

  function move(id: string, status: Status) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  function remove(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="app">
      <h1>Team Board</h1>

      <form className="add-form" onSubmit={addTask} noValidate>
        <label>
          Title *
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={error !== null}
            aria-describedby="title-help"
          />
        </label>
        <label>
          Assignee
          <input value={assignee} onChange={(e) => setAssignee(e.target.value)} maxLength={40} />
        </label>
        <button type="submit">Add task</button>
        <p id="title-help" className={error ? 'error' : 'hint'} role={error ? 'alert' : undefined}>
          {error ?? `${title.trim().length}/${MAX_TITLE}`}
        </p>
      </form>

      <div className="board">
        {STATUSES.map((col, colIndex) => {
          const items = tasks.filter((t) => t.status === col.key);
          const prev = STATUSES[colIndex - 1];
          const next = STATUSES[colIndex + 1];
          return (
            <section key={col.key} className="column" aria-labelledby={`h-${col.key}`}>
              <h2 id={`h-${col.key}`}>
                {col.label} <span className="count">{items.length}</span>
              </h2>
              {items.length === 0 && <p className="empty">No tasks</p>}
              <ul>
                {items.map((t) => (
                  <li key={t.id} className="card">
                    <div className="card-title">{t.title}</div>
                    <div className="meta">
                      {t.assignee ?? 'Unassigned'} · {new Date(t.createdAt).toLocaleDateString()}
                    </div>
                    <div className="actions">
                      {prev && <button onClick={() => move(t.id, prev.key)}>← {prev.label}</button>}
                      {next && <button onClick={() => move(t.id, next.key)}>{next.label} →</button>}
                      <button className="delete" onClick={() => remove(t.id)} aria-label={`Delete ${t.title}`}>
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

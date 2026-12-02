import { useEffect, useState } from 'react';
import { STATUSES, tasksApi, toInput, type Task, type TaskInput, type TaskStatus } from '../api/tasks';
import { TaskForm } from '../components/task-form';
import { TaskCard } from '../components/task-card';

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    tasksApi
      .list()
      .then(setTasks)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const replace = (task: Task) => setTasks((all) => all.map((t) => (t.id === task.id ? task : t)));

  async function create(input: TaskInput) {
    const task = await tasksApi.create(input);
    setTasks((all) => [...all, task]);
  }

  async function update(id: number, input: TaskInput) {
    replace(await tasksApi.update(id, input));
    setEditingId(null);
  }

  async function move(task: Task, status: TaskStatus) {
    try {
      setError(null);
      replace(await tasksApi.update(task.id, toInput(task, { status })));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function remove(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      setError(null);
      await tasksApi.remove(task.id);
      setTasks((all) => all.filter((t) => t.id !== task.id));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="app">
      <h1>Team Board</h1>

      <section className="panel" aria-label="New task">
        <h2>New task</h2>
        <TaskForm submitLabel="Add task" onSubmit={create} />
      </section>

      {error && (
        <p className="error banner" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="board">
          {STATUSES.map((col) => {
            const items = tasks.filter((t) => t.status === col.key);
            return (
              <section key={col.key} className="column" aria-labelledby={`col-${col.key}`}>
                <h2 id={`col-${col.key}`}>
                  {col.label} <span className="count">{items.length}</span>
                </h2>
                {items.length === 0 && <p className="empty">No tasks</p>}
                <ul>
                  {items.map((task) =>
                    editingId === task.id ? (
                      <li key={task.id} className="card editing">
                        <TaskForm
                          initial={toInput(task)}
                          submitLabel="Save"
                          onSubmit={(input) => update(task.id, input)}
                          onCancel={() => setEditingId(null)}
                        />
                      </li>
                    ) : (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onMove={(status) => move(task, status)}
                        onEdit={() => setEditingId(task.id)}
                        onDelete={() => remove(task)}
                      />
                    ),
                  )}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}

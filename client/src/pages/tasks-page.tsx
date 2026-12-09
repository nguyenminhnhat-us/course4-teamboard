import { useEffect, useState } from 'react';
import { STATUSES, tasksApi, toInput, type Task, type TaskInput, type TaskStatus } from '../api/tasks';
import { TaskForm } from '../components/task-form';
import { TaskCard } from '../components/task-card';
import { MyTasks } from '../components/my-tasks';

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  // US-02 keyboard AC: after a move the card is re-mounted in another column, so we focus it again
  // and announce the move for screen-reader users.
  const [focusId, setFocusId] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');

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
      replace(await tasksApi.setStatus(task.id, status));
      setFocusId(task.id);
      setAnnouncement(`Moved "${task.title}" to ${STATUSES.find((s) => s.key === status)?.label}`);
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

      <p className="sr-only" role="status">
        {announcement}
      </p>
      {error && (
        <p className="error banner" role="alert">
          {error}
        </p>
      )}
      {!loading && <MyTasks tasks={tasks} />}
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
                        focus={focusId === task.id}
                        onFocused={() => setFocusId(null)}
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

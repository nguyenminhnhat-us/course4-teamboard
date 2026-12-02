import { useState, type FormEvent } from 'react';
import { STATUSES, type TaskInput, type TaskStatus } from '../api/tasks';

const MAX_TITLE = 80;

interface Props {
  initial?: TaskInput;
  submitLabel: string;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancel?: () => void;
}

const empty: TaskInput = { title: '', description: '', assignee: '', status: 'todo', dueDate: '' };

export function TaskForm({ initial = empty, submitLabel, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<TaskInput>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const title = values.title.trim();
    // Quick client-side check (PRD US-01); the server validates again.
    if (!title) return setError('Title is required');
    if (title.length > MAX_TITLE) return setError(`Title must be at most ${MAX_TITLE} characters`);
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ ...values, title });
      if (!onCancel) setValues(empty); // create form: reset after success
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <label className="grow">
        Title *
        <input value={values.title} onChange={(e) => set('title', e.target.value)} aria-invalid={!!error} />
      </label>
      <label>
        Assignee
        <input value={values.assignee ?? ''} maxLength={40} onChange={(e) => set('assignee', e.target.value)} />
      </label>
      <label>
        Due date
        <input type="date" value={values.dueDate ?? ''} onChange={(e) => set('dueDate', e.target.value)} />
      </label>
      <label>
        Status
        <select value={values.status} onChange={(e) => set('status', e.target.value as TaskStatus)}>
          {STATUSES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <label className="full">
        Description
        <textarea
          rows={2}
          maxLength={1000}
          value={values.description ?? ''}
          onChange={(e) => set('description', e.target.value)}
        />
      </label>
      <div className="form-actions full">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
        <span className={error ? 'error' : 'hint'} role={error ? 'alert' : undefined}>
          {error ?? `${values.title.trim().length}/${MAX_TITLE}`}
        </span>
      </div>
    </form>
  );
}

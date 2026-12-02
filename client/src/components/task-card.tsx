import { STATUSES, type Task, type TaskStatus } from '../api/tasks';

interface Props {
  task: Task;
  onMove: (status: TaskStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
}

function formatDate(ymd: string): string {
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}

function todayYmd(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function TaskCard({ task, onMove, onEdit, onDelete }: Props) {
  const index = STATUSES.findIndex((s) => s.key === task.status);
  const prev = STATUSES[index - 1];
  const next = STATUSES[index + 1];
  const overdue = task.dueDate !== null && task.status !== 'done' && task.dueDate < todayYmd();

  return (
    <li className={`card${overdue ? ' overdue' : ''}`}>
      <div className="card-title">{task.title}</div>
      {task.description && <p className="card-desc">{task.description}</p>}
      <div className="meta">
        <span>{task.assignee ?? 'Unassigned'}</span>
        {task.dueDate && <span>Due {formatDate(task.dueDate)}</span>}
        {overdue && <span className="badge">Overdue</span>}
      </div>
      <div className="actions">
        {prev && <button onClick={() => onMove(prev.key)}>← {prev.label}</button>}
        {next && <button onClick={() => onMove(next.key)}>{next.label} →</button>}
        <button onClick={onEdit}>Edit</button>
        <button className="danger" onClick={onDelete} aria-label={`Delete ${task.title}`}>
          Delete
        </button>
      </div>
    </li>
  );
}

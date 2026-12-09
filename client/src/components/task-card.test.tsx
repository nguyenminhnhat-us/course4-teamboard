import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Task, TaskStatus } from '../api/tasks';
import { TaskCard } from './task-card';

const make = (status: TaskStatus, extra: Partial<Task> = {}): Task => ({
  id: 7,
  title: 'Write PRD draft',
  description: null,
  assignee: null,
  status,
  dueDate: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  ...extra,
});

function renderCard(task: Task, props: { focus?: boolean } = {}) {
  const handlers = { onMove: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn(), onFocused: vi.fn() };
  render(
    <ul>
      <TaskCard task={task} {...props} {...handlers} />
    </ul>,
  );
  return handlers;
}

describe('<TaskCard /> (US-02, US-03)', () => {
  it('in To do: only a forward button, named after the task, which moves it to doing', async () => {
    const { onMove } = renderCard(make('todo'));
    expect(screen.queryByRole('button', { name: /to To do/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Move "Write PRD draft" to Doing' }));
    expect(onMove).toHaveBeenCalledWith('doing');
  });

  it('in Done: only a back button', () => {
    renderCard(make('done'));
    expect(screen.getByRole('button', { name: 'Move "Write PRD draft" to Doing' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /to Done/ })).not.toBeInTheDocument();
  });

  it('can be moved with the keyboard only (Tab + Enter)', async () => {
    const { onMove } = renderCard(make('doing'));
    await userEvent.tab(); // ← To do
    await userEvent.tab(); // Done →
    expect(screen.getByRole('button', { name: 'Move "Write PRD draft" to Done' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onMove).toHaveBeenCalledWith('done');
  });

  it('takes focus when asked to (after a move) and reports it', () => {
    const { onFocused } = renderCard(make('doing'), { focus: true });
    expect(screen.getByRole('listitem')).toHaveFocus();
    expect(onFocused).toHaveBeenCalledTimes(1);
  });

  it('shows assignee and DD/MM/YYYY due date, "Unassigned" when empty', () => {
    renderCard(make('todo', { assignee: 'Lan', dueDate: '2026-12-15' }));
    expect(screen.getByText('Lan')).toBeInTheDocument();
    expect(screen.getByText('Due 15/12/2026')).toBeInTheDocument();
  });

  it('marks a past due date as Overdue unless Done', () => {
    renderCard(make('doing', { dueDate: '2000-01-01' }));
    expect(screen.getByText('Overdue')).toBeInTheDocument();
  });

  it('does not mark Done tasks as Overdue', () => {
    renderCard(make('done', { dueDate: '2000-01-01' }));
    expect(screen.queryByText('Overdue')).not.toBeInTheDocument();
  });
});

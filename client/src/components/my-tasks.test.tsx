import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { tasksApi, type Task } from '../api/tasks';
import { MyTasks } from './my-tasks';

const task = (id: number, title: string, assignee: string | null, dueDate: string | null = null): Task => ({
  id,
  title,
  assignee,
  dueDate,
  description: null,
  status: 'todo',
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
});

const board = [task(1, 'a', 'Minh'), task(2, 'b', 'Lan'), task(3, 'c', 'Lan'), task(4, 'd', null)];

describe('<MyTasks /> (US-05)', () => {
  beforeEach(() => {
    vi.spyOn(tasksApi, 'myTasks').mockReset();
  });

  it('offers each assignee once, sorted, and calls no API before a name is chosen', () => {
    render(<MyTasks tasks={board} />);
    const options = screen.getAllByRole('option').map((o) => o.textContent);
    expect(options).toEqual(['— choose your name —', 'Lan', 'Minh']);
    expect(tasksApi.myTasks).not.toHaveBeenCalled();
  });

  it('shows the API result in order, with "No due date" and Overdue, and remembers the name', async () => {
    vi.mocked(tasksApi.myTasks).mockResolvedValue([task(9, 'Old bug', 'Lan', '2000-01-01'), task(8, 'Slides', 'Lan')]);
    render(<MyTasks tasks={board} />);

    await userEvent.selectOptions(screen.getByLabelText('I am'), 'Lan');

    const items = await screen.findAllByRole('listitem');
    expect(tasksApi.myTasks).toHaveBeenCalledWith('Lan');
    expect(items[0]).toHaveTextContent('Old bug');
    expect(items[0]).toHaveTextContent('Overdue');
    expect(items[1]).toHaveTextContent('No due date');
    expect(localStorage.getItem('teamboard.me')).toBe('Lan');
  });

  it('starts with the remembered name', async () => {
    localStorage.setItem('teamboard.me', 'Minh');
    vi.mocked(tasksApi.myTasks).mockResolvedValue([]);
    render(<MyTasks tasks={board} />);
    expect(screen.getByLabelText('I am')).toHaveValue('Minh');
    expect(await screen.findByText('No tasks assigned to Minh.')).toBeInTheDocument();
  });

  it('shows the API error', async () => {
    vi.mocked(tasksApi.myTasks).mockRejectedValue(new Error('Cannot reach the server. Is it running?'));
    render(<MyTasks tasks={board} />);
    await userEvent.selectOptions(screen.getByLabelText('I am'), 'Lan');
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server');
  });
});

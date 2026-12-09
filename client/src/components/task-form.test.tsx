import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskForm } from './task-form';

describe('<TaskForm /> (US-01)', () => {
  it('shows "Title is required" and does not submit a blank title', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm submitLabel="Add task" onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/Title/), '   ');
    await userEvent.click(screen.getByRole('button', { name: 'Add task' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Title is required');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the trimmed title and resets the create form', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<TaskForm submitLabel="Add task" onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/Title/), '  Write PRD draft ');
    await userEvent.type(screen.getByLabelText('Assignee'), 'Lan');
    await userEvent.click(screen.getByRole('button', { name: 'Add task' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Write PRD draft', assignee: 'Lan', status: 'todo' }));
    expect(screen.getByLabelText(/Title/)).toHaveValue('');
  });

  it('shows the server error and keeps what was typed', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Due date is not a valid date'));
    render(<TaskForm submitLabel="Add task" onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/Title/), 'Report');
    await userEvent.click(screen.getByRole('button', { name: 'Add task' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Due date is not a valid date');
    expect(screen.getByLabelText(/Title/)).toHaveValue('Report');
  });
});

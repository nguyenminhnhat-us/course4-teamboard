import { describe, expect, it } from 'vitest';
import { formatDate, isOverdue, todayYmd } from './dates';

describe('dates', () => {
  it('formats YYYY-MM-DD as DD/MM/YYYY (US-03)', () => {
    expect(formatDate('2026-12-15')).toBe('15/12/2026');
  });

  it('builds today from local time with zero padding', () => {
    expect(todayYmd(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it.each([
    ['2026-12-08', 'todo', true],
    ['2026-12-08', 'doing', true],
    ['2026-12-08', 'done', false], // finished tasks are never overdue
    ['2026-12-09', 'todo', false], // due today is not overdue yet
    [null, 'todo', false],
  ])('isOverdue(dueDate=%s, status=%s) on 2026-12-09 → %s', (dueDate, status, expected) => {
    expect(isOverdue({ dueDate, status }, '2026-12-09')).toBe(expected);
  });
});

/** "YYYY-MM-DD" → "DD/MM/YYYY" (PRD US-03 format). Never goes through `new Date(string)`, so no timezone shift. */
export function formatDate(ymd: string): string {
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}

/** Today's local date as "YYYY-MM-DD". */
export function todayYmd(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** US-03: due before today and not Done. */
export function isOverdue(task: { dueDate: string | null; status: string }, today: string = todayYmd()): boolean {
  return task.dueDate !== null && task.status !== 'done' && task.dueDate < today;
}

import { expect, test, type Page } from '@playwright/test';

/** YYYY-MM-DD for today + n days (browser local time). */
function ymd(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function addTask(page: Page, title: string, assignee: string, dueDate: string) {
  const form = page.getByRole('region', { name: 'New task' });
  await form.getByLabel(/Title/).fill(title);
  await form.getByLabel('Assignee').fill(assignee);
  await form.getByLabel('Due date').fill(dueDate);
  await form.getByRole('button', { name: 'Add task' }).click();
  await expect(page.getByRole('region', { name: /^To do/ }).getByText(title)).toBeVisible();
}

// PRD §5 Demo Day flow: leader sees who is overdue (US-03) → a member opens My tasks (US-05)
// → moves a task to Done with the keyboard (US-02). Role-based locators only.
test('Demo Day flow: overdue → My tasks → move to Done with the keyboard', async ({ page }) => {
  const run = Date.now();
  const late = `Fix login bug ${run}`;
  const soon = `Demo script ${run}`;
  const other = `CI pipeline ${run}`;
  const lan = `Lan ${run}`; // unique name so the test also works on a non-empty DB

  await page.goto('/');
  await addTask(page, late, lan, ymd(-2));
  await addTask(page, soon, lan, ymd(3));
  await addTask(page, other, `Minh ${run}`, ymd(1));

  // Leader: the late task is marked Overdue
  const card = (title: string) => page.getByRole('listitem').filter({ hasText: title });
  await expect(card(late).getByText('Overdue')).toBeVisible();
  await expect(card(soon).getByText('Overdue')).toHaveCount(0);

  // Member: My tasks shows exactly Lan's 2 tasks, earliest due date first
  const myTasks = page.getByRole('region', { name: 'My tasks' });
  await myTasks.getByLabel('I am').selectOption(lan);
  await expect(myTasks.getByRole('listitem')).toHaveCount(2);
  await expect(myTasks.getByRole('listitem').nth(0)).toContainText(late);
  await expect(myTasks.getByRole('listitem').nth(1)).toContainText(soon);

  // Keyboard only: focus the move button, Enter → Doing; focus stays on the moved card
  await page.getByRole('button', { name: `Move "${late}" to Doing` }).focus();
  await page.keyboard.press('Enter');
  const doing = page.getByRole('region', { name: /^Doing/ });
  await expect(doing.getByRole('listitem').filter({ hasText: late })).toBeFocused();
  await expect(page.getByRole('status')).toHaveText(`Moved "${late}" to Doing`);

  // Tab, Tab → "Done →", Space → Done; Overdue badge disappears everywhere
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: `Move "${late}" to Done` })).toBeFocused();
  await page.keyboard.press('Space');
  const done = page.getByRole('region', { name: /^Done/ });
  await expect(done.getByText(late)).toBeVisible();
  await expect(card(late).getByText('Overdue')).toHaveCount(0);

  // Survives a reload, and My tasks remembers who I am
  await page.reload();
  await expect(done.getByText(late)).toBeVisible();
  await expect(myTasks.getByLabel('I am')).toHaveValue(lan);
  await expect(myTasks.getByRole('listitem').filter({ hasText: late })).toContainText('Done');
});

test('blank title shows an error and creates nothing', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Loading…')).toHaveCount(0);
  const before = await page.getByRole('listitem').count();
  const form = page.getByRole('region', { name: 'New task' });
  await form.getByLabel(/Title/).fill('   ');
  await form.getByRole('button', { name: 'Add task' }).click();
  await expect(form.getByRole('alert')).toHaveText('Title is required');
  await expect(page.getByRole('listitem')).toHaveCount(before);
});

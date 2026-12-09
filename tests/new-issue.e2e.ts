import { test, expect } from 'e2e';

test.describe('new issue', { tags: ['new-issue'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/new');
  });

  test('creates an issue with a priority, an assignee, and labels', async ({ agent, screen }) => {
    const title = 'Dark mode flickers on page load';

    await agent.act(
      'Create an issue titled {title} with {priority} priority, assigned to {assignee}, with the {first} and {second} labels',
      { params: { title, priority: 'High', assignee: 'Grace Hopper', first: 'Bug', second: 'Feature' } },
    );

    await expect(screen.getByRole('status')).toHaveText(`Created TRK-7: ${title}`);
    await expect(screen.getByRole('listitem', title)).toContainText('High');
    await expect(screen.getByRole('listitem', title)).toContainText('Grace Hopper');
    await agent.assert(`The issue list shows ${title} as a new Open issue assigned to Grace Hopper`);
  });

  test('rejects a title shorter than five characters', async ({ agent, screen }) => {
    // Name the error as the goal's outcome: a decision model reads any error on screen as a failed step.
    await agent.act('Submit the new issue form with the title {title} to see the validation error', {
      params: { title: 'Bug' },
    });

    await expect(screen.getByRole('alert')).toHaveText('Title must be at least 5 characters.');
    await expect(screen.getByRole('heading', 'New issue')).toBeVisible();
  });
});

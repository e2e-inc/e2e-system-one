import { test, expect } from 'e2e';

test.describe('issues', { tags: ['issues'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/issues');
  });

  const list = 'Issue list';

  test('narrows the list by status and search', async ({ agent, screen }) => {
    await agent.act('Filter the issues to the {status} status, then search for {query}', {
      params: { status: 'In progress', query: 'login' },
    });

    await expect(screen.getByRole('list', list).getByRole('listitem')).toHaveCount(1);
    await expect(screen.getByRole('listitem', 'Login button misaligned on mobile')).toBeVisible();
    await expect(screen.getByText('Showing 1 of 6 issues')).toBeVisible();
  });

  test('moves an issue to done', async ({ agent, screen }) => {
    const title = 'Rate-limit the public API';
    const other = 'Login page times out on slow networks';

    await agent.act('Change the status of the issue {title} to {status}', { params: { title, status: 'Done' } });

    await expect(screen.getByLabel(`Status of ${title}`)).toHaveValue('Done');
    await expect(screen.getByLabel(`Status of ${other}`)).toHaveValue('Open');
    // A literal, not a {placeholder}: @e2e-dev/decision 0.3.4 doesn't send agent.assert params to Jev.
    await agent.assert(`The status of ${title} is Done`);
  });
});

import { test, expect } from 'e2e';

test.describe('settings', { tags: ['settings'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/settings');
  });

  test('saves the dark theme and a weekly digest', async ({ agent, screen }) => {
    await agent.act('Switch to the {theme} theme, set the digest frequency to {digest}, and save the settings', {
      params: { theme: 'Dark', digest: 'Weekly' },
    });

    await expect(screen.getByRole('status')).toHaveText('Settings saved.');
    await agent.assert('The saved preferences show the Dark theme and a Weekly digest');
  });

  test('turns email notifications off', async ({ agent, screen }) => {
    await agent.act('Turn off email notifications and save the settings');

    await expect(screen.getByRole('switch', 'Email notifications')).not.toBeChecked();
    await expect(screen.getByRole('status')).toHaveText('Settings saved.');
    await agent.assert('The saved preferences show email notifications are Off');
  });

  test('renames the signed-in user', async ({ agent, screen }) => {
    const name = 'Ada King';

    await agent.act('Change the display name to {name} and save the settings', { params: { name } });

    await expect(screen.getByText(`Signed in as ${name}`)).toBeVisible();
    await expect(screen.getByTestId('saved-display-name')).toHaveText(name);
  });
});

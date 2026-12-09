import { test, expect } from 'e2e';

test.describe('team', { tags: ['team'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/team');
  });

  const members = 'Members';

  test('invites a member as an editor', async ({ agent, screen }) => {
    const email = 'margaret@tracker.test';

    await agent.act('Invite {email} to the team as an {role}', { params: { email, role: 'Editor' } });

    const invited = screen.getByRole('listitem', email);
    await expect(invited).toContainText('Editor');
    await expect(invited).toContainText('Invited');
    await expect(screen.getByRole('list', members).getByRole('listitem')).toHaveCount(4);
  });

  test('removes a member', async ({ agent, screen }) => {
    // The second member shown, so a remove that always drops the first row fails.
    await agent.act('Remove {name} from the team', { params: { name: 'Grace Hopper' } });

    await expect(screen.getByRole('listitem', 'Grace Hopper')).toHaveCount(0);
    await expect(screen.getByRole('listitem', 'Ada Lovelace')).toBeVisible();
    await expect(screen.getByRole('list', members).getByRole('listitem')).toHaveCount(2);
    await expect(screen.getByRole('status')).toHaveText('Removed Grace Hopper from the team.');
  });
});

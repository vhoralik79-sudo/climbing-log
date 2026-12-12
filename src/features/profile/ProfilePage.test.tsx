import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { db } from '../../db/db';
import { getSettings } from '../../db/settings';
import { ProfilePage } from './ProfilePage';

beforeEach(async () => {
  await db.settings.clear();
});

describe('ProfilePage', () => {
  it('shows the default scales and saves a change', async () => {
    render(<ProfilePage />);

    const rope = await screen.findByRole('combobox', { name: /Lano/ });
    expect(rope).toHaveValue('uiaa');
    expect(screen.getByRole('combobox', { name: 'Boulder' })).toHaveValue('font');

    await userEvent.selectOptions(rope, 'french');

    await waitFor(async () => expect((await getSettings()).ropeScale).toBe('french'));
    await waitFor(() => expect(rope).toHaveValue('french'));
  });
});

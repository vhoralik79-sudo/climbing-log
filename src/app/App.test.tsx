import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from './App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App layout', () => {
  it('shows the Today page by default', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Dnes' })).toBeInTheDocument();
  });

  it('navigates between tabs from the bottom bar', async () => {
    renderAt('/');
    const nav = screen.getByRole('navigation', { name: 'Hlavní navigace' });

    await userEvent.click(within(nav).getByRole('link', { name: 'Statistiky' }));
    expect(await screen.findByRole('heading', { name: 'Statistiky' })).toBeInTheDocument();

    await userEvent.click(within(nav).getByRole('link', { name: 'Nový zápis' }));
    expect(screen.getByRole('heading', { name: 'Zápis' })).toBeInTheDocument();
  });

  it('redirects unknown paths to Today', () => {
    renderAt('/neexistuje');
    expect(screen.getByRole('heading', { name: 'Dnes' })).toBeInTheDocument();
  });
});

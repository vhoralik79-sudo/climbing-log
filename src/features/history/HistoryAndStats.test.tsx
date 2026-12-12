import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from '../../app/App';
import { addAscent } from '../../db/ascents';
import { db } from '../../db/db';
import { createPlace } from '../../db/places';
import { endSession, startSession } from '../../db/sessions';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()));
  const gym = await createPlace({ name: 'Smíchoff', type: 'gym' });
  const session = await startSession(gym.id);
  await addAscent({
    sessionId: session.id,
    type: 'boulder',
    gradeScale: 'font',
    gradeLabel: '6A',
    style: 'flash',
    attempts: 1,
  });
  await addAscent({
    sessionId: session.id,
    type: 'boulder',
    gradeScale: 'font',
    gradeLabel: '6C',
    style: 'attempt',
    attempts: 3,
    routeName: 'Žlutá převislá',
  });
  await endSession(session.id);
});

describe('History', () => {
  it('lists sessions and filters by route name without diacritics', async () => {
    const user = userEvent.setup();
    renderAt('/historie');

    expect(await screen.findByText('Smíchoff')).toBeInTheDocument();
    expect(screen.getByText('2 výstupy')).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: 'Hledat cestu' }), 'zluta');
    expect(await screen.findByText('1 výstup')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Zrušit filtry' }));
    expect(await screen.findByText('2 výstupy')).toBeInTheDocument();
  });

  it('enables the grade filter once a type is chosen', async () => {
    const user = userEvent.setup();
    renderAt('/historie');

    const grade = await screen.findByRole('combobox', { name: 'Od obtížnosti' });
    expect(grade).toBeDisabled();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Typ' }), 'boulder');
    expect(grade).toBeEnabled();
    await user.selectOptions(grade, 'od 6B');
    expect(await screen.findByText('1 výstup')).toBeInTheDocument();
  });
});

describe('Stats', () => {
  it('shows the headline numbers for bouldering', async () => {
    renderAt('/statistiky');

    // The same words also head the table under the chart; the tile label is a span.
    const hardest = (await screen.findByText('Nejtěžší přelez', { selector: 'span' }))
      .parentElement!;
    expect(within(hardest).getByText('6A')).toBeInTheDocument();
    expect(
      within(screen.getByText('Přelezy celkem').parentElement!).getByText('1'),
    ).toBeInTheDocument();
    expect(
      within(screen.getByText('Pokusy bez přelezu').parentElement!).getByText('1'),
    ).toBeInTheDocument();
  });

  it('says when there is nothing on the rope yet', async () => {
    const user = userEvent.setup();
    renderAt('/statistiky');
    await user.click(await screen.findByRole('radio', { name: 'Lano' }));
    expect(await screen.findByText(/žádné výstupy tohoto druhu/)).toBeInTheDocument();
  });
});

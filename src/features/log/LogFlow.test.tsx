import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from '../../app/App';
import { db } from '../../db/db';
import { addAscent } from '../../db/ascents';
import { createPlace } from '../../db/places';
import { getActiveSession, startSession } from '../../db/sessions';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()));
  vi.spyOn(window, 'confirm').mockReturnValue(true);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Today', () => {
  it('adds a place, starts and ends a session', async () => {
    const user = userEvent.setup();
    renderAt('/');

    await user.type(await screen.findByLabelText('Nové místo'), 'Smíchoff');
    await user.click(screen.getByRole('button', { name: 'Přidat místo' }));
    await user.click(await screen.findByRole('button', { name: 'Začít session' }));

    expect(await screen.findByText('Smíchoff')).toBeInTheDocument();
    expect(await getActiveSession()).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Ukončit session' }));
    await waitFor(async () => expect(await getActiveSession()).toBeUndefined());
  });

  it('repeats the last ascent with one tap', async () => {
    const user = userEvent.setup();
    const place = await createPlace({ name: 'Smíchoff', type: 'gym' });
    const session = await startSession(place.id);
    await addAscent({
      sessionId: session.id,
      type: 'boulder',
      gradeScale: 'font',
      gradeLabel: '6A',
      style: 'flash',
      attempts: 1,
    });
    renderAt('/');

    await user.click(await screen.findByRole('button', { name: /Dát znovu: 6A/ }));
    await waitFor(async () => expect(await db.ascents.count()).toBe(2));
  });
});

describe('Log', () => {
  it('asks to start a session first', async () => {
    renderAt('/zapis');
    expect(await screen.findByText(/Nejdřív začni session/)).toBeInTheDocument();
  });

  it('logs an ascent into the running session', async () => {
    const user = userEvent.setup();
    const place = await createPlace({ name: 'Tetín', type: 'crag' });
    await startSession(place.id);
    renderAt('/zapis');

    const type = await screen.findByRole('radiogroup', { name: 'Typ' });
    await user.click(within(type).getByRole('radio', { name: 'Prvolezec' }));
    await user.click(
      within(screen.getByRole('radiogroup', { name: 'Obtížnost' })).getByRole('radio', {
        name: '7-',
      }),
    );
    await user.click(
      within(screen.getByRole('radiogroup', { name: 'Styl' })).getByRole('radio', { name: 'RP' }),
    );
    await user.click(screen.getByRole('button', { name: 'Pokusy: více' }));
    await user.type(screen.getByLabelText('Název cesty (nepovinné)'), 'Hladová zeď');
    await user.click(screen.getByRole('button', { name: 'Uložit' }));

    // Back on Today with the new ascent listed.
    expect(await screen.findByRole('heading', { name: 'Dnes' })).toBeInTheDocument();
    const [ascent] = await db.ascents.toArray();
    expect(ascent).toMatchObject({
      type: 'lead',
      gradeScale: 'uiaa',
      gradeLabel: '7-',
      style: 'redpoint',
      attempts: 2,
      routeName: 'Hladová zeď',
    });
    expect(await screen.findByText('7-')).toBeInTheDocument();
  });

  it('edits and deletes an ascent', async () => {
    const user = userEvent.setup();
    const place = await createPlace({ name: 'Tetín', type: 'crag' });
    const session = await startSession(place.id);
    const ascent = await addAscent({
      sessionId: session.id,
      type: 'boulder',
      gradeScale: 'font',
      gradeLabel: '6A',
      style: 'attempt',
      attempts: 4,
    });

    renderAt(`/zapis?upravit=${ascent.id}`);
    await user.click(
      within(await screen.findByRole('radiogroup', { name: 'Styl' })).getByRole('radio', {
        name: 'RP',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Uložit změny' }));
    await waitFor(async () => expect((await db.ascents.get(ascent.id))?.style).toBe('redpoint'));

    await user.click(await screen.findByRole('link', { name: /6A/ }));
    await user.click(await screen.findByRole('button', { name: 'Smazat výstup' }));
    await waitFor(async () => expect(await db.ascents.count()).toBe(0));
  });
});

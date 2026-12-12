import { db } from './db';
import { addAscent, deleteAscent, getLastAscent, listAscents, updateAscent } from './ascents';
import { createPlace, listPlaces } from './places';
import { deleteSession, endSession, getActiveSession, startSession } from './sessions';
import { DEFAULT_SETTINGS, getSettings, updateSettings } from './settings';

const at = (iso: string) => new Date(iso);

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()));
});

describe('settings', () => {
  it('returns defaults before anything is saved', async () => {
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('saves changes and keeps the rest', async () => {
    await updateSettings({ ropeScale: 'french' });
    expect(await getSettings()).toMatchObject({ ropeScale: 'french', boulderScale: 'font' });
  });
});

describe('places', () => {
  it('lists the most recently used place first', async () => {
    const gym = await createPlace({ name: 'Smíchoff', type: 'gym' }, at('2026-12-01T10:00:00Z'));
    await createPlace({ name: 'Tetín', type: 'crag' }, at('2026-12-02T10:00:00Z'));
    await startSession(gym.id, at('2026-12-03T10:00:00Z'));

    expect((await listPlaces()).map((p) => p.name)).toEqual(['Smíchoff', 'Tetín']);
  });

  it('rejects an empty name', async () => {
    await expect(createPlace({ name: '  ', type: 'gym' })).rejects.toThrow();
  });
});

describe('sessions', () => {
  it('allows only one running session', async () => {
    const place = await createPlace({ name: 'Smíchoff', type: 'gym' });
    const session = await startSession(place.id);
    await expect(startSession(place.id)).rejects.toThrow('already running');

    expect((await getActiveSession())?.id).toBe(session.id);
    await endSession(session.id);
    expect(await getActiveSession()).toBeUndefined();
  });

  it('deletes a session together with its ascents', async () => {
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

    await deleteSession(session.id);
    expect(await db.ascents.count()).toBe(0);
  });
});

describe('ascents', () => {
  async function newSession() {
    const place = await createPlace({ name: 'Tetín', type: 'crag' });
    return startSession(place.id);
  }

  it('stores the internal value next to the original label', async () => {
    const session = await newSession();
    const ascent = await addAscent({
      sessionId: session.id,
      type: 'lead',
      gradeScale: 'uiaa',
      gradeLabel: '7-',
      style: 'redpoint',
      attempts: 3,
      routeName: '  Hladová zeď ',
    });

    expect(ascent).toMatchObject({ gradeLabel: '7-', gradeValue: 8, routeName: 'Hladová zeď' });
    expect(await listAscents(session.id)).toHaveLength(1);
  });

  it('rejects a boulder scale on a rope climb and zero attempts', async () => {
    const session = await newSession();
    const base = {
      sessionId: session.id,
      type: 'lead' as const,
      gradeScale: 'uiaa' as const,
      gradeLabel: '6',
      style: 'onsight' as const,
      attempts: 1,
    };
    await expect(addAscent({ ...base, gradeScale: 'font', gradeLabel: '6A' })).rejects.toThrow();
    await expect(addAscent({ ...base, attempts: 0 })).rejects.toThrow();
  });

  it('recomputes the value on update and finds the last ascent', async () => {
    const session = await newSession();
    const first = await addAscent(
      {
        sessionId: session.id,
        type: 'toprope',
        gradeScale: 'french',
        gradeLabel: '5c',
        style: 'flash',
        attempts: 1,
      },
      at('2026-12-12T10:00:00Z'),
    );
    const second = await addAscent(
      {
        sessionId: session.id,
        type: 'toprope',
        gradeScale: 'french',
        gradeLabel: '6a',
        style: 'attempt',
        attempts: 2,
      },
      at('2026-12-12T10:05:00Z'),
    );

    const updated = await updateAscent(first.id, { gradeLabel: '6b' });
    expect(updated.gradeValue).toBe(10);
    expect((await getLastAscent())?.id).toBe(second.id);

    await deleteAscent(second.id);
    expect((await getLastAscent())?.id).toBe(first.id);
  });
});

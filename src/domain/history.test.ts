import { toValue } from './grades';
import { buildHistory, normalize } from './history';
import type { Ascent, Session } from './types';

const sessions: Session[] = [
  { id: 's1', placeId: 'gym', date: '2026-12-01', startedAt: '2026-12-01T17:00:00Z' },
  { id: 's2', placeId: 'crag', date: '2026-12-06', startedAt: '2026-12-06T09:00:00Z' },
  { id: 's3', placeId: 'gym', date: '2026-12-10', startedAt: '2026-12-10T17:00:00Z' },
];

function ascent(id: string, sessionId: string, partial: Partial<Ascent>): Ascent {
  return {
    id,
    sessionId,
    type: 'boulder',
    gradeScale: 'font',
    gradeLabel: '6A',
    gradeValue: toValue('font', '6A'),
    style: 'flash',
    attempts: 1,
    createdAt: '2026-12-01T17:10:00Z',
    updatedAt: '2026-12-01T17:10:00Z',
    ...partial,
  };
}

const ascents: Ascent[] = [
  ascent('a1', 's1', {}),
  ascent('a2', 's1', {
    gradeLabel: '6C',
    gradeValue: toValue('font', '6C'),
    style: 'redpoint',
    createdAt: '2026-12-01T17:30:00Z',
  }),
  ascent('a3', 's2', {
    type: 'lead',
    gradeScale: 'uiaa',
    gradeLabel: '7-',
    gradeValue: toValue('uiaa', '7-'),
    routeName: 'Hladová zeď',
    createdAt: '2026-12-06T10:00:00Z',
  }),
];

describe('buildHistory', () => {
  it('lists all sessions newest first without a filter, empty ones included', () => {
    const history = buildHistory(sessions, ascents);
    expect(history.map((h) => h.session.id)).toEqual(['s3', 's2', 's1']);
    expect(history[2].ascents.map((a) => a.id)).toEqual(['a2', 'a1']);
  });

  it('keeps only matching ascents and their sessions', () => {
    const history = buildHistory(sessions, ascents, { style: 'redpoint' });
    expect(history).toHaveLength(1);
    expect(history[0].ascents.map((a) => a.id)).toEqual(['a2']);
  });

  it('filters by place, type and minimum grade', () => {
    expect(buildHistory(sessions, ascents, { placeId: 'crag' }).map((h) => h.session.id)).toEqual([
      's2',
    ]);
    expect(
      buildHistory(sessions, ascents, {
        type: 'boulder',
        minGradeValue: toValue('font', '6B'),
      }).flatMap((h) => h.ascents.map((a) => a.id)),
    ).toEqual(['a2']);
  });

  it('finds a route by name without diacritics', () => {
    expect(normalize('Hladová Zeď')).toBe('hladova zed');
    const history = buildHistory(sessions, ascents, { query: 'zed' });
    expect(history.flatMap((h) => h.ascents.map((a) => a.id))).toEqual(['a3']);
  });
});

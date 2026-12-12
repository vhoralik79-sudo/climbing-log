import type { Ascent, AscentStyle, ClimbType, Session } from './types';

export interface HistoryFilter {
  type?: ClimbType;
  style?: AscentStyle;
  placeId?: string;
  /** Lowest internal grade value; used together with `type`. */
  minGradeValue?: number;
  query?: string;
}

export interface HistoryEntry {
  session: Session;
  ascents: Ascent[];
}

/** Lowercase without diacritics, so "zed" finds "Hladová zeď". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function isFilterActive(filter: HistoryFilter): boolean {
  return Boolean(
    filter.type ||
    filter.style ||
    filter.placeId ||
    filter.minGradeValue !== undefined ||
    filter.query?.trim(),
  );
}

function matches(a: Ascent, filter: HistoryFilter, query: string): boolean {
  if (filter.type && a.type !== filter.type) return false;
  if (filter.style && a.style !== filter.style) return false;
  if (filter.minGradeValue !== undefined && a.gradeValue < filter.minGradeValue) return false;
  if (query && !normalize(a.routeName ?? '').includes(query)) return false;
  return true;
}

/**
 * Sessions newest first, each with its ascents newest first. With an active
 * filter only matching ascents are kept and sessions without any are dropped.
 */
export function buildHistory(
  sessions: Session[],
  ascents: Ascent[],
  filter: HistoryFilter = {},
): HistoryEntry[] {
  const bySession = new Map<string, Ascent[]>();
  for (const a of ascents) {
    const list = bySession.get(a.sessionId) ?? [];
    list.push(a);
    bySession.set(a.sessionId, list);
  }

  const active = isFilterActive(filter);
  const query = normalize(filter.query ?? '');

  return [...sessions]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .filter((s) => !filter.placeId || s.placeId === filter.placeId)
    .map((session) => ({
      session,
      ascents: (bySession.get(session.id) ?? [])
        .filter((a) => matches(a, filter, query))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    }))
    .filter((entry) => !active || entry.ascents.length > 0);
}

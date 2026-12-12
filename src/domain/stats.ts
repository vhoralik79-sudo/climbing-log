import { gradesOf, toLabel } from './grades';
import type { Ascent, AscentStyle, GradeScale } from './types';

/** Rope climbs (top rope and lead) are charted apart from bouldering. */
export type ClimbKind = 'rope' | 'boulder';

/** Styles that mean the climb was completed. An attempt is not a send. */
const SENT_STYLES: ReadonlySet<AscentStyle> = new Set(['onsight', 'flash', 'redpoint', 'repeat']);

export function isSend(ascent: Ascent): boolean {
  return SENT_STYLES.has(ascent.style);
}

export function isKind(ascent: Ascent, kind: ClimbKind): boolean {
  return (ascent.type === 'boulder') === (kind === 'boulder');
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Local YYYY-MM of a timestamp. */
export function monthOf(timestamp: string): string {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

/** Local date (YYYY-MM-DD) of the Monday that starts the week of a date. */
export function weekStartOf(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function nextMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${pad(m + 1)}`;
}

export interface MonthPoint {
  month: string;
  /** Hardest send of the month as an internal grade value; null when nothing was sent. */
  value: number | null;
}

/** Hardest send per month, every month from the first send to the last. */
export function hardestByMonth(ascents: Ascent[], kind: ClimbKind): MonthPoint[] {
  const best = new Map<string, number>();
  for (const a of ascents) {
    if (!isKind(a, kind) || !isSend(a)) continue;
    const month = monthOf(a.createdAt);
    best.set(month, Math.max(best.get(month) ?? -Infinity, a.gradeValue));
  }
  if (best.size === 0) return [];

  const months = [...best.keys()].sort();
  const points: MonthPoint[] = [];
  for (let m = months[0]; m <= months.at(-1)!; m = nextMonth(m)) {
    points.push({ month: m, value: best.get(m) ?? null });
  }
  return points;
}

export interface WeekPoint {
  weekStart: string;
  count: number;
}

/** Number of logged climbs (sends and attempts) in each of the last `weeks` weeks. */
export function weeklyCounts(
  ascents: Ascent[],
  kind: ClimbKind,
  now = new Date(),
  weeks = 12,
): WeekPoint[] {
  const points: WeekPoint[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7 * i);
    points.push({ weekStart: weekStartOf(day), count: 0 });
  }
  const index = new Map(points.map((p, i) => [p.weekStart, i]));
  for (const a of ascents) {
    if (!isKind(a, kind)) continue;
    const i = index.get(weekStartOf(new Date(a.createdAt)));
    if (i !== undefined) points[i].count++;
  }
  return points;
}

export interface PyramidRow {
  label: string;
  count: number;
}

/**
 * Sends per grade in the given scale, hardest first, covering every grade from
 * the easiest to the hardest send (grades in between with zero sends included).
 */
export function gradePyramid(ascents: Ascent[], kind: ClimbKind, scale: GradeScale): PyramidRow[] {
  const counts = new Map<string, number>();
  for (const a of ascents) {
    if (!isKind(a, kind) || !isSend(a)) continue;
    const label = toLabel(scale, a.gradeValue);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const grades = gradesOf(scale);
  const sent = grades.map((g, i) => (counts.has(g.label) ? i : -1)).filter((i) => i >= 0);
  if (sent.length === 0) return [];
  return grades
    .slice(sent[0], sent.at(-1)! + 1)
    .map((g) => ({ label: g.label, count: counts.get(g.label) ?? 0 }))
    .reverse();
}

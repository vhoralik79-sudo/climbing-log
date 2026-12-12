import { scaleFitsType, toValue } from '../domain/grades';
import type { Ascent, AscentStyle, ClimbType, GradeScale } from '../domain/types';
import { db } from './db';
import { newId, nowTimestamp } from './time';

export interface NewAscent {
  sessionId: string;
  type: ClimbType;
  gradeScale: GradeScale;
  gradeLabel: string;
  style: AscentStyle;
  attempts: number;
  routeName?: string;
  note?: string;
}

function validate(input: Pick<NewAscent, 'type' | 'gradeScale' | 'attempts'>) {
  if (!scaleFitsType(input.gradeScale, input.type)) {
    throw new Error(`Scale ${input.gradeScale} does not fit ${input.type}`);
  }
  if (!Number.isInteger(input.attempts) || input.attempts < 1) {
    throw new Error('Attempts must be a whole number of at least 1');
  }
}

const clean = (text?: string) => text?.trim() || undefined;

export async function addAscent(input: NewAscent, now = new Date()): Promise<Ascent> {
  validate(input);
  if (!(await db.sessions.get(input.sessionId))) throw new Error('Unknown session');
  const ascent: Ascent = {
    id: newId(),
    sessionId: input.sessionId,
    type: input.type,
    gradeValue: toValue(input.gradeScale, input.gradeLabel),
    gradeScale: input.gradeScale,
    gradeLabel: input.gradeLabel,
    style: input.style,
    attempts: input.attempts,
    routeName: clean(input.routeName),
    note: clean(input.note),
    createdAt: nowTimestamp(now),
    updatedAt: nowTimestamp(now),
  };
  await db.ascents.add(ascent);
  return ascent;
}

export type AscentChanges = Partial<Omit<NewAscent, 'sessionId'>>;

export async function updateAscent(
  id: string,
  changes: AscentChanges,
  now = new Date(),
): Promise<Ascent> {
  const current = await db.ascents.get(id);
  if (!current) throw new Error('Unknown ascent');
  const merged = { ...current, ...changes };
  validate(merged);
  const next: Ascent = {
    ...merged,
    gradeValue: toValue(merged.gradeScale, merged.gradeLabel),
    routeName: clean(merged.routeName),
    note: clean(merged.note),
    updatedAt: nowTimestamp(now),
  };
  await db.ascents.put(next);
  return next;
}

export async function deleteAscent(id: string): Promise<void> {
  await db.ascents.delete(id);
}

/** Ascents of one session in the order they were logged. */
export function listAscents(sessionId: string): Promise<Ascent[]> {
  return db.ascents.where('sessionId').equals(sessionId).sortBy('createdAt');
}

/** The most recently logged ascent, used to prefill the log form. */
export function getLastAscent(): Promise<Ascent | undefined> {
  return db.ascents.orderBy('createdAt').last();
}

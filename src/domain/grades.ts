import type { BoulderScale, ClimbType, GradeScale, RopeScale } from './types';

/**
 * Grade conversion tables. Each row is one step of an internal difficulty scale;
 * the row index is the internal value. Conversions between scales are approximate
 * (common comparison tables), which is why the original label is always stored too.
 */
const ROPE_ROWS: ReadonlyArray<Record<RopeScale, string>> = [
  { uiaa: '3', french: '2', yds: '5.3' },
  { uiaa: '4', french: '3', yds: '5.4' },
  { uiaa: '5-', french: '4a', yds: '5.5' },
  { uiaa: '5', french: '4b', yds: '5.6' },
  { uiaa: '5+', french: '4c', yds: '5.7' },
  { uiaa: '6-', french: '5a', yds: '5.8' },
  { uiaa: '6', french: '5b', yds: '5.9' },
  { uiaa: '6+', french: '5c', yds: '5.10a' },
  { uiaa: '7-', french: '6a', yds: '5.10b' },
  { uiaa: '7', french: '6a+', yds: '5.10c' },
  { uiaa: '7+', french: '6b', yds: '5.10d' },
  { uiaa: '7+', french: '6b+', yds: '5.11a' },
  { uiaa: '8-', french: '6c', yds: '5.11b' },
  { uiaa: '8', french: '6c+', yds: '5.11c' },
  { uiaa: '8+', french: '7a', yds: '5.11d' },
  { uiaa: '8+', french: '7a+', yds: '5.12a' },
  { uiaa: '9-', french: '7b', yds: '5.12b' },
  { uiaa: '9', french: '7b+', yds: '5.12c' },
  { uiaa: '9', french: '7c', yds: '5.12d' },
  { uiaa: '9+', french: '7c+', yds: '5.13a' },
  { uiaa: '10-', french: '8a', yds: '5.13b' },
  { uiaa: '10', french: '8a+', yds: '5.13c' },
  { uiaa: '10', french: '8b', yds: '5.13d' },
  { uiaa: '10+', french: '8b+', yds: '5.14a' },
  { uiaa: '11-', french: '8c', yds: '5.14b' },
  { uiaa: '11', french: '8c+', yds: '5.14c' },
  { uiaa: '11+', french: '9a', yds: '5.14d' },
  { uiaa: '11+', french: '9a+', yds: '5.15a' },
  { uiaa: '12-', french: '9b', yds: '5.15b' },
  { uiaa: '12', french: '9b+', yds: '5.15c' },
  { uiaa: '12+', french: '9c', yds: '5.15d' },
];

const BOULDER_ROWS: ReadonlyArray<Record<BoulderScale, string>> = [
  { v: 'VB', font: '3' },
  { v: 'V0', font: '4' },
  { v: 'V1', font: '5' },
  { v: 'V2', font: '5+' },
  { v: 'V3', font: '6A' },
  { v: 'V3', font: '6A+' },
  { v: 'V4', font: '6B' },
  { v: 'V4', font: '6B+' },
  { v: 'V5', font: '6C' },
  { v: 'V5', font: '6C+' },
  { v: 'V6', font: '7A' },
  { v: 'V7', font: '7A+' },
  { v: 'V8', font: '7B' },
  { v: 'V8', font: '7B+' },
  { v: 'V9', font: '7C' },
  { v: 'V10', font: '7C+' },
  { v: 'V11', font: '8A' },
  { v: 'V12', font: '8A+' },
  { v: 'V13', font: '8B' },
  { v: 'V14', font: '8B+' },
  { v: 'V15', font: '8C' },
  { v: 'V16', font: '8C+' },
  { v: 'V17', font: '9A' },
];

export interface Grade {
  label: string;
  /** Internal value: mean row index of the rows this label covers. */
  value: number;
}

function buildGrades<S extends string>(rows: ReadonlyArray<Record<S, string>>, scale: S): Grade[] {
  const indexes = new Map<string, number[]>();
  rows.forEach((row, i) => {
    const list = indexes.get(row[scale]) ?? [];
    list.push(i);
    indexes.set(row[scale], list);
  });
  return [...indexes].map(([label, list]) => ({
    label,
    value: list.reduce((a, b) => a + b, 0) / list.length,
  }));
}

const GRADES: Record<GradeScale, Grade[]> = {
  uiaa: buildGrades(ROPE_ROWS, 'uiaa'),
  french: buildGrades(ROPE_ROWS, 'french'),
  yds: buildGrades(ROPE_ROWS, 'yds'),
  v: buildGrades(BOULDER_ROWS, 'v'),
  font: buildGrades(BOULDER_ROWS, 'font'),
};

export const ROPE_SCALES: readonly RopeScale[] = ['uiaa', 'french', 'yds'];
export const BOULDER_SCALES: readonly BoulderScale[] = ['v', 'font'];

export const SCALE_NAMES: Record<GradeScale, string> = {
  uiaa: 'UIAA',
  french: 'Francouzská',
  yds: 'YDS',
  v: 'V-stupnice',
  font: 'Fontainebleau',
};

export function isBoulderScale(scale: GradeScale): scale is BoulderScale {
  return scale === 'v' || scale === 'font';
}

/** Whether a scale can be used for the given type of climbing. */
export function scaleFitsType(scale: GradeScale, type: ClimbType): boolean {
  return isBoulderScale(scale) === (type === 'boulder');
}

/** All grades of a scale, easiest first. */
export function gradesOf(scale: GradeScale): readonly Grade[] {
  return GRADES[scale];
}

/** Internal value of a label; throws for a label the scale does not know. */
export function toValue(scale: GradeScale, label: string): number {
  const grade = GRADES[scale].find((g) => g.label === label);
  if (!grade) throw new Error(`Unknown grade "${label}" in scale ${scale}`);
  return grade.value;
}

/** Closest label in a scale for an internal value. */
export function toLabel(scale: GradeScale, value: number): string {
  let best = GRADES[scale][0];
  for (const grade of GRADES[scale]) {
    if (Math.abs(grade.value - value) < Math.abs(best.value - value)) best = grade;
  }
  return best.label;
}

/** Converts a label between two scales of the same kind (rope or boulder). */
export function convert(from: GradeScale, label: string, to: GradeScale): string {
  if (isBoulderScale(from) !== isBoulderScale(to)) {
    throw new Error(`Cannot convert between ${from} and ${to}`);
  }
  return toLabel(to, toValue(from, label));
}

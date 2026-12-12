import { toValue } from './grades';
import { gradePyramid, hardestByMonth, weekStartOf, weeklyCounts } from './stats';
import type { Ascent, AscentStyle, ClimbType, GradeScale } from './types';

let seq = 0;
function ascent(
  type: ClimbType,
  scale: GradeScale,
  label: string,
  style: AscentStyle,
  createdAt: string,
): Ascent {
  return {
    id: `a${++seq}`,
    sessionId: 's1',
    type,
    gradeScale: scale,
    gradeLabel: label,
    gradeValue: toValue(scale, label),
    style,
    attempts: 1,
    createdAt,
    updatedAt: createdAt,
  };
}

// Midday UTC keeps every timestamp on the same local date in European time zones.
const data: Ascent[] = [
  ascent('lead', 'uiaa', '6', 'redpoint', '2026-09-10T12:00:00Z'),
  ascent('lead', 'uiaa', '7-', 'flash', '2026-09-20T12:00:00Z'),
  ascent('lead', 'uiaa', '8', 'attempt', '2026-09-21T12:00:00Z'), // attempt: not a send
  ascent('toprope', 'french', '6a+', 'onsight', '2026-11-02T12:00:00Z'), // = UIAA 7
  ascent('boulder', 'font', '6B', 'flash', '2026-11-03T12:00:00Z'),
  ascent('boulder', 'font', '6B', 'redpoint', '2026-12-08T12:00:00Z'),
  ascent('boulder', 'font', '6A', 'repeat', '2026-12-09T12:00:00Z'),
  ascent('boulder', 'font', '7A', 'attempt', '2026-12-10T12:00:00Z'),
];

describe('hardestByMonth', () => {
  it('takes the hardest rope send per month and fills empty months with null', () => {
    expect(hardestByMonth(data, 'rope')).toEqual([
      { month: '2026-09', value: toValue('uiaa', '7-') },
      { month: '2026-10', value: null },
      { month: '2026-11', value: toValue('uiaa', '7') },
    ]);
  });

  it('ignores attempts', () => {
    expect(hardestByMonth(data, 'boulder').at(-1)).toEqual({
      month: '2026-12',
      value: toValue('font', '6B'),
    });
  });

  it('is empty without sends', () => {
    expect(hardestByMonth([], 'rope')).toEqual([]);
  });
});

describe('weeklyCounts', () => {
  it('starts weeks on Monday', () => {
    expect(weekStartOf(new Date(2026, 11, 13))).toBe('2026-12-07'); // Sunday
    expect(weekStartOf(new Date(2026, 11, 7))).toBe('2026-12-07'); // Monday
  });

  it('counts every logged boulder of the last weeks, attempts included', () => {
    const weeks = weeklyCounts(data, 'boulder', new Date(2026, 11, 12), 6);
    expect(weeks.map((w) => w.weekStart)).toEqual([
      '2026-11-02',
      '2026-11-09',
      '2026-11-16',
      '2026-11-23',
      '2026-11-30',
      '2026-12-07',
    ]);
    expect(weeks.map((w) => w.count)).toEqual([1, 0, 0, 0, 0, 3]);
  });
});

describe('gradePyramid', () => {
  it('counts sends per grade, hardest first, with gaps between', () => {
    expect(gradePyramid(data, 'boulder', 'font')).toEqual([
      { label: '6B', count: 2 },
      { label: '6A+', count: 0 },
      { label: '6A', count: 1 },
    ]);
  });

  it('shows rope sends in the chosen scale', () => {
    expect(gradePyramid(data, 'rope', 'uiaa')).toEqual([
      { label: '7', count: 1 },
      { label: '7-', count: 1 },
      { label: '6+', count: 0 },
      { label: '6', count: 1 },
    ]);
  });
});

import {
  BOULDER_SCALES,
  ROPE_SCALES,
  convert,
  gradesOf,
  scaleFitsType,
  toLabel,
  toValue,
} from './grades';
import type { GradeScale } from './types';

const ALL_SCALES: GradeScale[] = [...ROPE_SCALES, ...BOULDER_SCALES];

describe.each(ALL_SCALES)('scale %s', (scale) => {
  it('has unique labels sorted from easiest to hardest', () => {
    const grades = gradesOf(scale);
    expect(new Set(grades.map((g) => g.label)).size).toBe(grades.length);
    for (let i = 1; i < grades.length; i++) {
      expect(grades[i].value).toBeGreaterThan(grades[i - 1].value);
    }
  });

  it('round-trips every label through its value', () => {
    for (const { label } of gradesOf(scale)) {
      expect(toLabel(scale, toValue(scale, label))).toBe(label);
    }
  });
});

describe('convert', () => {
  it.each([
    ['french', '6a', 'uiaa', '7-'],
    ['french', '6a', 'yds', '5.10b'],
    ['uiaa', '10-', 'french', '8a'],
    ['yds', '5.12a', 'french', '7a+'],
    ['font', '7A', 'v', 'V6'],
    ['v', 'V0', 'font', '4'],
  ] as const)('%s %s -> %s %s', (from, label, to, expected) => {
    expect(convert(from, label, to)).toBe(expected);
  });

  it('maps a label shared by two rows between their equivalents', () => {
    // UIAA 7+ covers French 6b and 6b+; the closest single label is either of them.
    expect(['6b', '6b+']).toContain(convert('uiaa', '7+', 'french'));
  });

  it('refuses to convert between rope and boulder scales', () => {
    expect(() => convert('french', '6a', 'font')).toThrow();
  });

  it('rejects unknown labels', () => {
    expect(() => toValue('uiaa', '13')).toThrow();
  });
});

describe('scaleFitsType', () => {
  it('pairs boulder scales with bouldering only', () => {
    expect(scaleFitsType('font', 'boulder')).toBe(true);
    expect(scaleFitsType('font', 'lead')).toBe(false);
    expect(scaleFitsType('uiaa', 'toprope')).toBe(true);
    expect(scaleFitsType('uiaa', 'boulder')).toBe(false);
  });
});

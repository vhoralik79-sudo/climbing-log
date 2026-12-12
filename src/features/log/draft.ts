import { gradesOf, isBoulderScale, toLabel } from '../../domain/grades';
import type { Ascent, AscentStyle, ClimbType, GradeScale, Settings } from '../../domain/types';

/** The state of the log form. */
export interface Draft {
  type: ClimbType;
  scale: GradeScale;
  label: string;
  style: AscentStyle;
  attempts: number;
  routeName: string;
  note: string;
}

export function defaultScale(settings: Settings, type: ClimbType): GradeScale {
  return type === 'boulder' ? settings.boulderScale : settings.ropeScale;
}

/** A sensible starting grade: about a third of the way up the scale. */
function startingLabel(scale: GradeScale): string {
  const grades = gradesOf(scale);
  return grades[Math.floor(grades.length / 3)].label;
}

/** A form for a new ascent, prefilled from the last logged one. */
export function newDraft(settings: Settings, last?: Ascent): Draft {
  const type = last?.type ?? 'boulder';
  const scale = defaultScale(settings, type);
  const label = !last
    ? startingLabel(scale)
    : last.gradeScale === scale
      ? last.gradeLabel
      : toLabel(scale, last.gradeValue);
  return {
    type,
    scale,
    label,
    style: last?.style ?? 'redpoint',
    attempts: 1,
    routeName: '',
    note: '',
  };
}

/** A form for editing an ascent: keeps its scale and label exactly as logged. */
export function editDraft(ascent: Ascent): Draft {
  return {
    type: ascent.type,
    scale: ascent.gradeScale,
    label: ascent.gradeLabel,
    style: ascent.style,
    attempts: ascent.attempts,
    routeName: ascent.routeName ?? '',
    note: ascent.note ?? '',
  };
}

/**
 * Switching between two rope types keeps the grade; switching between rope and
 * boulder moves to the default scale of the other kind.
 */
export function withType(draft: Draft, settings: Settings, type: ClimbType): Draft {
  if (isBoulderScale(draft.scale) === (type === 'boulder')) return { ...draft, type };
  const scale = defaultScale(settings, type);
  return { ...draft, type, scale, label: startingLabel(scale) };
}

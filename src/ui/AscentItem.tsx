import { Link } from 'react-router';
import { CLIMB_TYPE_LABELS, STYLE_LABELS, attemptsLabel } from '../domain/labels';
import type { Ascent } from '../domain/types';
import styles from './AscentItem.module.css';

/** One ascent in a list; tapping it opens the edit form and returns to `from`. */
export function AscentItem({ ascent, from }: { ascent: Ascent; from: string }) {
  return (
    <Link to={`/zapis?upravit=${ascent.id}`} state={{ from }} className={styles.item}>
      <span className={styles.grade}>{ascent.gradeLabel}</span>
      <span>
        {STYLE_LABELS[ascent.style]} · {CLIMB_TYPE_LABELS[ascent.type]} ·{' '}
        {attemptsLabel(ascent.attempts)}
        {ascent.routeName && <span className={styles.muted}> · {ascent.routeName}</span>}
      </span>
    </Link>
  );
}

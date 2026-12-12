import { STYLE_LABELS, formatTime } from '../../domain/labels';
import type { Ascent, Place, Session } from '../../domain/types';
import { AscentItem } from '../../ui/AscentItem';
import ui from '../../ui/ui.module.css';
import styles from './Today.module.css';

interface Props {
  session: Session;
  place: Place | undefined;
  ascents: Ascent[];
  last: Ascent | undefined;
  onRepeat: (last: Ascent) => void;
  onEnd: () => void;
}

export function ActiveSession({ session, place, ascents, last, onRepeat, onEnd }: Props) {
  return (
    <div>
      <p className={styles.sessionHeader}>
        <strong>{place?.name ?? 'Neznámé místo'}</strong>
        <span className={styles.muted}> · od {formatTime(session.startedAt)}</span>
      </p>

      {last && (
        <button type="button" className={`${ui.button} ${ui.wide}`} onClick={() => onRepeat(last)}>
          Dát znovu: {last.gradeLabel} · {STYLE_LABELS[last.style]}
          {last.routeName ? ` · ${last.routeName}` : ''}
        </button>
      )}

      <h2 className={styles.listHeading}>Výstupy ({ascents.length})</h2>
      {ascents.length === 0 ? (
        <p className={styles.muted}>Zatím nic. Přidej první výstup tlačítkem „+ Zápis“.</p>
      ) : (
        <ol className={styles.list}>
          {[...ascents].reverse().map((a) => (
            <li key={a.id}>
              <AscentItem ascent={a} from="/" />
            </li>
          ))}
        </ol>
      )}

      <button type="button" className={`${ui.button} ${ui.wide} ${styles.end}`} onClick={onEnd}>
        Ukončit session
      </button>
    </div>
  );
}

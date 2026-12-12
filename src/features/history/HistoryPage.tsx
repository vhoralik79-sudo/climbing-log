import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { db } from '../../db/db';
import { listPlaces } from '../../db/places';
import { getSettings } from '../../db/settings';
import { gradesOf } from '../../domain/grades';
import { buildHistory, isFilterActive, type HistoryFilter } from '../../domain/history';
import { CLIMB_TYPE_LABELS, STYLE_LABELS, PLACE_TYPE_LABELS } from '../../domain/labels';
import type { AscentStyle, ClimbType } from '../../domain/types';
import { AscentItem } from '../../ui/AscentItem';
import ui from '../../ui/ui.module.css';
import { defaultScale } from '../log/draft';
import styles from './History.module.css';

function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('cs-CZ', {
    weekday: 'short',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  });
}

function countLabel(n: number): string {
  if (n === 1) return '1 výstup';
  if (n >= 2 && n <= 4) return `${n} výstupy`;
  return `${n} výstupů`;
}

export function HistoryPage() {
  const [filter, setFilter] = useState<HistoryFilter>({});
  const set = (changes: Partial<HistoryFilter>) => setFilter((f) => ({ ...f, ...changes }));

  const data = useLiveQuery(async () => {
    const [sessions, ascents, places, settings] = await Promise.all([
      db.sessions.toArray(),
      db.ascents.toArray(),
      listPlaces(),
      getSettings(),
    ]);
    return { sessions, ascents, places, settings };
  });

  const history = data ? buildHistory(data.sessions, data.ascents, filter) : [];
  const placeName = (id: string) => data?.places.find((p) => p.id === id)?.name ?? 'Neznámé místo';
  const gradeScale = data && filter.type ? defaultScale(data.settings, filter.type) : undefined;

  return (
    <section>
      <h1>Historie</h1>

      <div className={styles.filters}>
        <input
          type="search"
          className={ui.input}
          aria-label="Hledat cestu"
          placeholder="Hledat cestu podle názvu"
          value={filter.query ?? ''}
          onChange={(e) => set({ query: e.target.value })}
        />
        <div className={styles.selects}>
          <select
            className={ui.input}
            aria-label="Typ"
            value={filter.type ?? ''}
            onChange={(e) =>
              // A grade threshold only makes sense within one scale, so reset it with the type.
              set({ type: (e.target.value || undefined) as ClimbType, minGradeValue: undefined })
            }
          >
            <option value="">Všechny typy</option>
            {(Object.keys(CLIMB_TYPE_LABELS) as ClimbType[]).map((t) => (
              <option key={t} value={t}>
                {CLIMB_TYPE_LABELS[t]}
              </option>
            ))}
          </select>

          <select
            className={ui.input}
            aria-label="Styl"
            value={filter.style ?? ''}
            onChange={(e) => set({ style: (e.target.value || undefined) as AscentStyle })}
          >
            <option value="">Všechny styly</option>
            {(Object.keys(STYLE_LABELS) as AscentStyle[]).map((s) => (
              <option key={s} value={s}>
                {STYLE_LABELS[s]}
              </option>
            ))}
          </select>

          <select
            className={ui.input}
            aria-label="Místo"
            value={filter.placeId ?? ''}
            onChange={(e) => set({ placeId: e.target.value || undefined })}
          >
            <option value="">Všechna místa</option>
            {data?.places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({PLACE_TYPE_LABELS[p.type]})
              </option>
            ))}
          </select>

          <select
            className={ui.input}
            aria-label="Od obtížnosti"
            disabled={!gradeScale}
            title={gradeScale ? undefined : 'Nejdřív vyber typ'}
            value={filter.minGradeValue ?? ''}
            onChange={(e) =>
              set({ minGradeValue: e.target.value === '' ? undefined : Number(e.target.value) })
            }
          >
            <option value="">{gradeScale ? 'Jakákoli obtížnost' : 'Obtížnost: vyber typ'}</option>
            {gradeScale &&
              gradesOf(gradeScale).map((g) => (
                <option key={g.label} value={g.value}>
                  od {g.label}
                </option>
              ))}
          </select>
        </div>
        {isFilterActive(filter) && (
          <button type="button" className={ui.button} onClick={() => setFilter({})}>
            Zrušit filtry
          </button>
        )}
      </div>

      {data && history.length === 0 && (
        <p className={styles.muted}>
          {isFilterActive(filter)
            ? 'Žádný výstup neodpovídá filtrům.'
            : 'Zatím žádné sessions. Začni na obrazovce Dnes.'}
        </p>
      )}

      <ul className={styles.sessions}>
        {history.map(({ session, ascents }) => (
          <li key={session.id}>
            <details className={styles.session} open={isFilterActive(filter) || undefined}>
              <summary className={styles.summary}>
                <span className={styles.date}>{formatDate(session.date)}</span>
                <span>{placeName(session.placeId)}</span>
                <span className={styles.muted}>
                  {countLabel(ascents.length)}
                  {!session.endedAt && ' · probíhá'}
                </span>
              </summary>
              {ascents.length === 0 ? (
                <p className={styles.muted}>Bez výstupů.</p>
              ) : (
                <ol className={styles.ascents}>
                  {ascents.map((a) => (
                    <li key={a.id}>
                      <AscentItem ascent={a} from="/historie" />
                    </li>
                  ))}
                </ol>
              )}
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}

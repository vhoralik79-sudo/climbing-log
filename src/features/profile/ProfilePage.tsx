import { useLiveQuery } from 'dexie-react-hooks';
import { BOULDER_SCALES, ROPE_SCALES, SCALE_NAMES } from '../../domain/grades';
import type { BoulderScale, RopeScale } from '../../domain/types';
import { getSettings, updateSettings } from '../../db/settings';
import styles from './ProfilePage.module.css';

export function ProfilePage() {
  const settings = useLiveQuery(getSettings);

  return (
    <section>
      <h1>Profil</h1>

      <h2 className={styles.heading}>Výchozí stupnice</h2>
      {settings && (
        <div className={styles.fields}>
          <label className={styles.field}>
            <span>Lano (top rope, prvolezec)</span>
            <select
              value={settings.ropeScale}
              onChange={(e) => updateSettings({ ropeScale: e.target.value as RopeScale })}
            >
              {ROPE_SCALES.map((scale) => (
                <option key={scale} value={scale}>
                  {SCALE_NAMES[scale]}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span>Boulder</span>
            <select
              value={settings.boulderScale}
              onChange={(e) => updateSettings({ boulderScale: e.target.value as BoulderScale })}
            >
              {BOULDER_SCALES.map((scale) => (
                <option key={scale} value={scale}>
                  {SCALE_NAMES[scale]}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <p className={styles.hint}>Místa, záloha a export přibudou v dalších verzích.</p>
    </section>
  );
}

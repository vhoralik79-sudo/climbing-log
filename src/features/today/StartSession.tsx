import { useState } from 'react';
import { PLACE_TYPE_LABELS } from '../../domain/labels';
import type { Place, PlaceType } from '../../domain/types';
import { createPlace } from '../../db/places';
import { startSession } from '../../db/sessions';
import { Segmented } from '../../ui/Segmented';
import ui from '../../ui/ui.module.css';
import styles from './Today.module.css';

const PLACE_TYPES = (Object.keys(PLACE_TYPE_LABELS) as PlaceType[]).map((value) => ({
  value,
  label: PLACE_TYPE_LABELS[value],
}));

export function StartSession({ places }: { places: Place[] }) {
  // Places come most recently used first, so the first one is the likely pick.
  const [chosenId, setChosenId] = useState<string | undefined>();
  const selectedId = chosenId ?? places[0]?.id;
  const [adding, setAdding] = useState(places.length === 0);
  const [name, setName] = useState('');
  const [type, setType] = useState<PlaceType>('gym');

  async function addPlace() {
    const place = await createPlace({ name, type });
    setChosenId(place.id);
    setName('');
    setAdding(false);
  }

  return (
    <div>
      <p className={styles.muted}>Žádná session neběží. Vyber místo a začni.</p>

      {places.length > 0 && (
        <>
          <span className={ui.fieldLabel} id="place-label">
            Místo
          </span>
          <Segmented
            label="Místo"
            columns={1}
            options={places.map((p) => ({
              value: p.id,
              label: `${p.name} · ${PLACE_TYPE_LABELS[p.type]}`,
            }))}
            value={selectedId}
            onChange={setChosenId}
          />
        </>
      )}

      {adding ? (
        <form
          className={styles.newPlace}
          onSubmit={(e) => {
            e.preventDefault();
            void addPlace();
          }}
        >
          <label className={ui.fieldLabel} htmlFor="place-name">
            Nové místo
          </label>
          <input
            id="place-name"
            className={ui.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="např. Smíchoff, Tetín"
            autoComplete="off"
          />
          <div className={styles.gap} />
          <Segmented label="Typ místa" options={PLACE_TYPES} value={type} onChange={setType} />
          <div className={styles.row}>
            <button type="submit" className={ui.button} disabled={!name.trim()}>
              Přidat místo
            </button>
            {places.length > 0 && (
              <button type="button" className={ui.button} onClick={() => setAdding(false)}>
                Zrušit
              </button>
            )}
          </div>
        </form>
      ) : (
        <button
          type="button"
          className={`${ui.button} ${styles.linkButton}`}
          onClick={() => setAdding(true)}
        >
          + Nové místo
        </button>
      )}

      <button
        type="button"
        className={`${ui.button} ${ui.primary} ${ui.wide} ${styles.start}`}
        disabled={!selectedId}
        onClick={() => selectedId && startSession(selectedId)}
      >
        Začít session
      </button>
    </div>
  );
}

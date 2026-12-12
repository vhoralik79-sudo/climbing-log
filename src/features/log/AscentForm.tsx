import { useState } from 'react';
import { SCALE_NAMES, gradesOf } from '../../domain/grades';
import { CLIMB_TYPE_LABELS, STYLE_LABELS } from '../../domain/labels';
import type { AscentStyle, ClimbType, Settings } from '../../domain/types';
import { Segmented } from '../../ui/Segmented';
import { Stepper } from '../../ui/Stepper';
import ui from '../../ui/ui.module.css';
import { withType, type Draft } from './draft';
import styles from './AscentForm.module.css';

const TYPES = (Object.keys(CLIMB_TYPE_LABELS) as ClimbType[]).map((value) => ({
  value,
  label: CLIMB_TYPE_LABELS[value],
}));

const STYLES = (Object.keys(STYLE_LABELS) as AscentStyle[]).map((value) => ({
  value,
  label: STYLE_LABELS[value],
}));

interface Props {
  settings: Settings;
  initial: Draft;
  submitLabel: string;
  onSubmit: (draft: Draft) => Promise<void>;
  onDelete?: () => void;
}

export function AscentForm({ settings, initial, submitLabel, onSubmit, onDelete }: Props) {
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const set = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));

  const grades = gradesOf(draft.scale).map((g) => ({ value: g.label, label: g.label }));

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
          await onSubmit(draft);
        } finally {
          setSaving(false);
        }
      }}
    >
      <span className={ui.fieldLabel}>Typ</span>
      <Segmented
        label="Typ"
        options={TYPES}
        value={draft.type}
        onChange={(type) => setDraft((d) => withType(d, settings, type))}
      />

      <span className={ui.fieldLabel}>Obtížnost ({SCALE_NAMES[draft.scale]})</span>
      <Segmented
        label="Obtížnost"
        options={grades}
        value={draft.label}
        columns={5}
        onChange={(label) => set({ label })}
      />

      <span className={ui.fieldLabel}>Styl</span>
      <Segmented
        label="Styl"
        options={STYLES}
        columns={3}
        value={draft.style}
        onChange={(style) => set({ style })}
      />

      <span className={ui.fieldLabel}>Pokusy</span>
      <Stepper label="Pokusy" value={draft.attempts} onChange={(attempts) => set({ attempts })} />

      <label className={ui.fieldLabel} htmlFor="route-name">
        Název cesty (nepovinné)
      </label>
      <input
        id="route-name"
        className={ui.input}
        value={draft.routeName}
        onChange={(e) => set({ routeName: e.target.value })}
        autoComplete="off"
      />

      <label className={ui.fieldLabel} htmlFor="note">
        Poznámka (nepovinné)
      </label>
      <input
        id="note"
        className={ui.input}
        value={draft.note}
        onChange={(e) => set({ note: e.target.value })}
        autoComplete="off"
      />

      <div className={styles.actions}>
        <button type="submit" className={`${ui.button} ${ui.primary} ${ui.wide}`} disabled={saving}>
          {submitLabel}
        </button>
        {onDelete && (
          <button
            type="button"
            className={`${ui.button} ${ui.danger} ${ui.wide}`}
            onClick={onDelete}
          >
            Smazat výstup
          </button>
        )}
      </div>
    </form>
  );
}

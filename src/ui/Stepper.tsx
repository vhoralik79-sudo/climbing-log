import styles from './ui.module.css';

interface Props {
  label: string;
  value: number;
  min?: number;
  onChange: (value: number) => void;
}

export function Stepper({ label, value, min = 1, onChange }: Props) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button
        type="button"
        className={styles.stepButton}
        aria-label={`${label}: méně`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        −
      </button>
      <output className={styles.stepValue} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={styles.stepButton}
        aria-label={`${label}: více`}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}

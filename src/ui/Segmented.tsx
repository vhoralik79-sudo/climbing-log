import styles from './ui.module.css';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  /** Lay the options out as a grid with this many columns instead of one row. */
  columns?: number;
}

/** A group of large tap targets of which exactly one is selected. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  columns,
}: Props<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={styles.segmented}
      style={{
        gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))`,
      }}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={
            option.value === value ? `${styles.segment} ${styles.selected}` : styles.segment
          }
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

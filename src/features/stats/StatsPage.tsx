import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { db } from '../../db/db';
import { getSettings } from '../../db/settings';
import { gradesOf, toLabel, toValue } from '../../domain/grades';
import {
  gradePyramid,
  hardestByMonth,
  isKind,
  isSend,
  weeklyCounts,
  type ClimbKind,
} from '../../domain/stats';
import type { GradeScale } from '../../domain/types';
import { Segmented } from '../../ui/Segmented';
import styles from './Stats.module.css';
import { useChartColors } from './useChartColors';

const KINDS = [
  { value: 'boulder' as const, label: 'Boulder' },
  { value: 'rope' as const, label: 'Lano' },
];

function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('cs-CZ', { month: 'short', year: '2-digit' });
}

function dayLabel(date: string): string {
  const [, m, d] = date.split('-').map(Number);
  return `${d}. ${m}.`;
}

export function StatsPage() {
  const [kind, setKind] = useState<ClimbKind>('boulder');
  const colors = useChartColors();

  const data = useLiveQuery(async () => {
    const [ascents, settings] = await Promise.all([db.ascents.toArray(), getSettings()]);
    return { ascents, settings };
  });

  const scale: GradeScale | undefined = data
    ? kind === 'boulder'
      ? data.settings.boulderScale
      : data.settings.ropeScale
    : undefined;

  return (
    <section>
      <h1>Statistiky</h1>
      <Segmented label="Druh lezení" options={KINDS} value={kind} onChange={setKind} />
      {data && scale && (
        <StatsBody
          ascents={data.ascents.filter((a) => isKind(a, kind))}
          kind={kind}
          scale={scale}
          colors={colors}
        />
      )}
    </section>
  );
}

interface BodyProps {
  ascents: Parameters<typeof hardestByMonth>[0];
  kind: ClimbKind;
  scale: GradeScale;
  colors: ReturnType<typeof useChartColors>;
}

function StatsBody({ ascents, kind, scale, colors }: BodyProps) {
  const sends = ascents.filter(isSend);
  if (ascents.length === 0) {
    return <p className={styles.muted}>Zatím tu nejsou žádné výstupy tohoto druhu.</p>;
  }

  const hardest = sends.length ? Math.max(...sends.map((a) => a.gradeValue)) : undefined;
  // Snap each point to a grade of the shown scale, so it sits on that grade's gridline
  // (e.g. Font 6A logged but V-scale shown: the point sits exactly on V3).
  const months = hardestByMonth(ascents, kind).map((p) => ({
    ...p,
    value: p.value === null ? null : toValue(scale, toLabel(scale, p.value)),
    label: monthLabel(p.month),
  }));
  const weeks = weeklyCounts(ascents, kind).map((w) => ({ ...w, label: dayLabel(w.weekStart) }));
  const pyramid = gradePyramid(ascents, kind, scale);

  // Y axis of the progress chart: every grade of the scale inside the data range.
  const values = months.flatMap((p) => (p.value === null ? [] : [p.value]));
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const ticks = gradesOf(scale)
    .map((g) => g.value)
    .filter((v) => v >= lo - 1 && v <= hi + 1);

  const axis = { stroke: colors.grid, tick: { fill: colors.text, fontSize: 12 } };
  const tooltip = {
    contentStyle: {
      background: colors.surface,
      border: `1px solid ${colors.grid}`,
      borderRadius: 8,
      fontSize: 13,
    },
    cursor: { stroke: colors.grid, fill: colors.grid, fillOpacity: 0.4 },
  };

  return (
    <>
      <div className={styles.tiles}>
        <div className={styles.tile}>
          <span className={styles.tileValue}>
            {hardest !== undefined ? toLabel(scale, hardest) : '–'}
          </span>
          <span className={styles.tileLabel}>Nejtěžší přelez</span>
        </div>
        <div className={styles.tile}>
          <span className={styles.tileValue}>{sends.length}</span>
          <span className={styles.tileLabel}>Přelezy celkem</span>
        </div>
        <div className={styles.tile}>
          <span className={styles.tileValue}>{ascents.length - sends.length}</span>
          <span className={styles.tileLabel}>Pokusy bez přelezu</span>
        </div>
      </div>

      <h2 className={styles.chartTitle}>Nejtěžší přelez po měsících</h2>
      {months.length === 0 ? (
        <p className={styles.muted}>Zatím žádný přelez, jen pokusy.</p>
      ) : (
        <>
          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={months} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={colors.grid} />
                <XAxis dataKey="label" {...axis} tickLine={false} />
                <YAxis
                  {...axis}
                  width={44}
                  tickLine={false}
                  domain={[lo - 1, hi + 1]}
                  ticks={ticks}
                  tickFormatter={(v: number) => toLabel(scale, v)}
                />
                <Tooltip
                  {...tooltip}
                  formatter={(v) => [toLabel(scale, Number(v)), 'Nejtěžší přelez']}
                />
                <Line
                  type="linear"
                  dataKey="value"
                  stroke={colors.mark}
                  strokeWidth={2}
                  dot={{ r: 4, fill: colors.mark, stroke: colors.surface, strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                  connectNulls
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <DataTable
            caption="Nejtěžší přelez po měsících"
            headers={['Měsíc', 'Nejtěžší přelez']}
            rows={months.map((p) => [p.label, p.value === null ? '–' : toLabel(scale, p.value)])}
          />
        </>
      )}

      <h2 className={styles.chartTitle}>Výstupy za týden (posledních 12 týdnů)</h2>
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeks} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={colors.grid} />
            <XAxis dataKey="label" {...axis} tickLine={false} interval="preserveStartEnd" />
            <YAxis {...axis} width={44} tickLine={false} allowDecimals={false} />
            <Tooltip
              {...tooltip}
              labelFormatter={(l) => `Týden od ${l}`}
              formatter={(v) => [v, 'Výstupy']}
            />
            <Bar
              dataKey="count"
              fill={colors.mark}
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption="Výstupy za týden"
        headers={['Týden od', 'Výstupy']}
        rows={weeks.map((w) => [w.label, String(w.count)])}
      />

      {pyramid.length > 0 && (
        <>
          <h2 className={styles.chartTitle}>Pyramida přelezů</h2>
          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height={Math.max(120, pyramid.length * 32)}>
              <BarChart
                data={pyramid}
                layout="vertical"
                margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
              >
                <CartesianGrid horizontal={false} stroke={colors.grid} />
                <XAxis type="number" {...axis} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="label" {...axis} width={44} tickLine={false} />
                <Tooltip {...tooltip} formatter={(v) => [v, 'Přelezy']} />
                <Bar
                  dataKey="count"
                  fill={colors.mark}
                  radius={[0, 4, 4, 0]}
                  maxBarSize={20}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <DataTable
            caption="Pyramida přelezů"
            headers={['Obtížnost', 'Přelezy']}
            rows={pyramid.map((r) => [r.label, String(r.count)])}
          />
        </>
      )}
    </>
  );
}

/** The chart's numbers as a table, for screen readers and exact values. */
function DataTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <details className={styles.table}>
      <summary>Zobrazit tabulku</summary>
      <table>
        <caption className={styles.srOnly}>{caption}</caption>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

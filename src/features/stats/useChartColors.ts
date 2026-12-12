import { useEffect, useState } from 'react';

export interface ChartColors {
  mark: string;
  grid: string;
  text: string;
  surface: string;
}

function read(): ChartColors {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    mark: get('--color-chart', '#d9480f'),
    grid: get('--color-chart-grid', '#ececea'),
    text: get('--color-text-muted', '#6b7280'),
    surface: get('--color-surface', '#ffffff'),
  };
}

/** Chart colors from the CSS theme, updated when the phone switches light/dark mode. */
export function useChartColors(): ChartColors {
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!query) return;
    const update = () => setColors(read());
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return colors;
}

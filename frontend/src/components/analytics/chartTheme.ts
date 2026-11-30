import { colors, chartColors } from '@/theme';

/** Оттенки Medkit для категорий (столбцы / сектора) */
export const SERIES_PALETTE = [
  colors.mint600,
  colors.mint400,
  colors.mint200,
  colors.mint100,
  '#5AA890',
  '#4A9A82',
  colors.chartMuted,
  '#9BB8AE',
  colors.mint50,
  '#6BA89A',
] as const;

export function shadeAt(index: number): string {
  return SERIES_PALETTE[index % SERIES_PALETTE.length] ?? SERIES_PALETTE[0];
}

export const chartTheme = {
  colors: chartColors,
  palette: SERIES_PALETTE,
  grid: {
    strokeDasharray: '3 3',
    stroke: chartColors.grid,
    vertical: false,
  },
  axis: {
    tick: { fill: chartColors.axis, fontSize: 12 },
    axisLine: false as const,
    tickLine: false as const,
  },
  tooltip: {
    contentStyle: {
      background: colors.surface,
      border: `1px solid ${chartColors.grid}`,
      borderRadius: 8,
      boxShadow: '0 1px 2px rgba(31, 42, 55, 0.04)',
      fontSize: 13,
      fontVariantNumeric: 'tabular-nums' as const,
    },
    labelStyle: { color: colors.text, fontWeight: 500 },
  },
  barRadius: [4, 4, 0, 0] as [number, number, number, number],
  barRadiusHorizontal: [0, 4, 4, 0] as [number, number, number, number],
};

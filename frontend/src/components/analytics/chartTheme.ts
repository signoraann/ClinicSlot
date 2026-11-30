import { colors, chartColors } from '@/theme';

/** Последовательная палитра: от тёмного к светлому. Для категорий без смысла порядка */
export const SERIES_PALETTE = [
  colors.ink700,
  '#3F5273',
  '#5C6F94',
  '#7F8DA6',
  '#A3AEC2',
  '#C5CCD8',
  colors.chartMuted,
  colors.ink500,
  colors.ink300,
  '#DCE1EA',
] as const;

export function shadeAt(index: number): string {
  return SERIES_PALETTE[index % SERIES_PALETTE.length] ?? SERIES_PALETTE[0];
}

export const chartTheme = {
  colors: chartColors,
  palette: SERIES_PALETTE,
  grid: {
    strokeDasharray: '',
    stroke: chartColors.grid,
    vertical: false,
  },
  axis: {
    tick: { fill: chartColors.axis, fontSize: 12 },
    axisLine: false as const,
    tickLine: false as const,
  },
  tooltip: {
    cursor: { fill: 'rgba(20, 26, 38, 0.05)' },
    contentStyle: {
      background: colors.ink900,
      border: 'none',
      borderRadius: 3,
      boxShadow: 'none',
      fontSize: 13,
      color: '#FFFFFF',
      fontVariantNumeric: 'tabular-nums' as const,
    },
    itemStyle: { color: '#FFFFFF' },
    labelStyle: { color: '#FFFFFF', fontWeight: 600 },
  },
  barRadius: [2, 2, 0, 0] as [number, number, number, number],
  barRadiusHorizontal: [0, 2, 2, 0] as [number, number, number, number],
};

import type { AnalyticsCard, AnalyticsPanel, AnalyticsSeries } from '@/types';
import { formatNumber } from './format';

export function findSeries(panel: AnalyticsPanel | undefined, key: string): AnalyticsSeries | undefined {
  return panel?.series.find((s) => s.key === key);
}

export function findCard(panel: AnalyticsPanel | undefined, key: string): AnalyticsCard | undefined {
  return panel?.cards.find((c) => c.key === key);
}

export function chartPoints(
  series: AnalyticsSeries | undefined,
  extraKey?: string,
): Array<{ label: string; value: number; value2?: number }> {
  if (!series) return [];
  return series.points.map((p) => {
    const extras = p.extras || {};
    const extraRaw = extraKey ? extras[extraKey] : undefined;
    const value2 =
      typeof extraRaw === 'number'
        ? extraRaw
        : extraRaw != null && !Number.isNaN(Number(extraRaw))
          ? Number(extraRaw)
          : undefined;
    return {
      label: p.label,
      value: Number(p.value ?? 0),
      ...(value2 !== undefined ? { value2 } : {}),
    };
  });
}

export function formatCardValue(card: AnalyticsCard | undefined): string {
  if (!card) return '—';
  // Backend may put a label (e.g. top specialty name) into unit with value 0
  if (card.key === 'topSpecialty' && card.unit) {
    return card.unit;
  }
  if (card.value == null) return 'Нет данных';
  const num = formatNumber(Number(card.value));
  if (!card.unit) return num;
  if (card.unit === '%' || card.unit === 'мин' || card.unit === 'ч') {
    return `${num} ${card.unit}`;
  }
  // Unusual unit string — show value and unit
  return `${num}${card.unit ? ` ${card.unit}` : ''}`;
}

export function cardComparisonText(card: AnalyticsCard | undefined): string | null {
  const c = card?.comparison;
  if (!c) return null;
  if (c.hint) return c.hint;
  if (c.percentChange == null && c.absoluteDiff == null) return null;
  const parts: string[] = [];
  if (c.percentChange != null) {
    const sign = c.percentChange > 0 ? '+' : '';
    parts.push(`${sign}${formatNumber(c.percentChange)} %`);
  }
  if (c.absoluteDiff != null) {
    const sign = c.absoluteDiff > 0 ? '+' : '';
    parts.push(`${sign}${formatNumber(c.absoluteDiff)} абс.`);
  }
  return parts.length ? `${parts.join(', ')} к пред. периоду` : null;
}

export function rowsToRecords(panel: AnalyticsPanel | undefined): Record<string, unknown>[] {
  return (panel?.rows || []).map((r) => r.cells);
}

export function inferColumns(rows: Record<string, unknown>[]): Array<{ key: string; title: string }> {
  const keys = new Set<string>();
  rows.forEach((row) => Object.keys(row).forEach((k) => keys.add(k)));
  const titles: Record<string, string> = {
    doctorId: 'ID врача',
    doctor: 'Врач',
    load: 'Загрузка, %',
    occupied: 'Занято',
    available: 'Доступно',
    free: 'Свободно',
    date: 'Дата',
    patient: 'Пациент',
    service: 'Услуга',
    status: 'Статус',
    startAt: 'Начало',
  };
  return [...keys].map((key) => ({ key, title: titles[key] || key }));
}

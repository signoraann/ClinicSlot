export interface AnalyticsComparison {
  percentChange: number | null;
  absoluteDiff: number | null;
  hint: string | null;
}

export interface AnalyticsCard {
  key: string;
  title: string;
  value: number | null;
  unit: string | null;
  comparison: AnalyticsComparison | null;
}

export interface AnalyticsSeriesPoint {
  label: string;
  value: number | null;
  extras?: Record<string, unknown> | null;
}

export interface AnalyticsSeries {
  key: string;
  title: string;
  points: AnalyticsSeriesPoint[];
}

export interface AnalyticsTableRow {
  cells: Record<string, unknown>;
}

export interface AnalyticsPanel {
  panel: string;
  cards: AnalyticsCard[];
  series: AnalyticsSeries[];
  rows: AnalyticsTableRow[];
  calculationHints: string[];
}

export type ReportType = 'APPOINTMENTS' | 'DOCTOR_LOAD' | 'SERVICES';

export interface ReportResult {
  headers: string[];
  rows: Record<string, unknown>[];
}

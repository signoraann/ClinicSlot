import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { analyticsApi } from '@/api';
import { AnalyticsFilters } from '@/components/analytics/AnalyticsFilters';
import { CalculationHint } from '@/components/analytics/CalculationHint';
import { ChartCard } from '@/components/analytics/ChartCard';
import { chartTheme } from '@/components/analytics/chartTheme';
import { MetricCard } from '@/components/analytics/MetricCard';
import { RankedBars, rankedHeight } from '@/components/analytics/RankedBars';
import { ReportTable } from '@/components/analytics/ReportTable';
import { ErrorAlert } from '@/components/ErrorAlert';
import { PageHeader } from '@/components/PageHeader';
import type { PeriodFilter } from '@/types';
import { chartPoints, findSeries, inferColumns, rowsToRecords } from '@/utils/analytics';
import { defaultPeriod } from '@/utils/dates';
import { formatNumber } from '@/utils/format';

/** Убирает пустые часы в начале и в конце суток, чтобы график не тянулся нулями. */
function trimEmptyEdges<T extends { value?: number | null }>(points: T[]): T[] {
  const filled = points.map((p, i) => ((p.value ?? 0) > 0 ? i : -1)).filter((i) => i >= 0);
  const first = filled[0];
  const last = filled[filled.length - 1];
  if (first === undefined || last === undefined) return [];
  return points.slice(first, last + 1);
}

export function DoctorLoadPage() {
  const [filter, setFilter] = useState<PeriodFilter>(defaultPeriod());

  const query = useQuery({
    queryKey: ['analytics', 'doctor-load', filter.dateFrom, filter.dateTo],
    queryFn: () => analyticsApi.getDoctorLoadAnalytics(filter),
  });

  const data = query.data;
  const loading = query.isLoading;
  const byDoctor = chartPoints(findSeries(data, 'byDoctor'));
  const byHour = trimEmptyEdges(chartPoints(findSeries(data, 'byHour')));
  const rows = rowsToRecords(data);
  const columns = inferColumns(rows);
  const hourPeak = Math.max(0, ...byHour.map((p) => p.value ?? 0));
  const chartHeight = rankedHeight(byDoctor.length);
  const { colors, grid, axis, tooltip, barRadius } = chartTheme;

  return (
      <div className="page-shell">
        <PageHeader
            title="Загрузка врачей"
            description="Как распределена нагрузка и есть ли простои свободных слотов."
        />
        <AnalyticsFilters value={filter} onChange={setFilter} showSpecialty={false} showDoctor={false} />
        {query.isError && <ErrorAlert error={query.error} onRetry={() => void query.refetch()} />}

        <div className="metric-grid">
          {(data?.cards || Array.from({ length: 4 })).map((card, i) => (
              <MetricCard
                  key={typeof card === 'object' && card && 'key' in card ? card.key : i}
                  card={typeof card === 'object' && card && 'key' in card ? card : undefined}
                  loading={loading}
              />
          ))}
        </div>

        <div className="charts-grid">
          <ChartCard
              title={findSeries(data, 'byDoctor')?.title || 'Загрузка по врачам, %'}
              subtitle="Тёмные полосы выше среднего по врачам, светлые ниже. Пунктир показывает среднее"
              loading={loading}
              empty={!byDoctor.length}
              className="span-7"
              height={chartHeight}
          >
            <RankedBars data={byDoctor} name="Загрузка" unit=" %" mode="average" maxValue={100} />
          </ChartCard>

          <ChartCard
              title={findSeries(data, 'byHour')?.title || 'Записи по часам'}
              subtitle="В какие часы приёмы концентрируются"
              loading={loading}
              empty={!byHour.length}
              className="span-5"
              height={chartHeight}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byHour} margin={{ top: 16, right: 0, left: -16, bottom: 0 }}>
                <CartesianGrid {...grid} />
                <XAxis dataKey="label" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip {...tooltip} />
                <Bar dataKey="value" name="Записи" radius={barRadius}>
                  {byHour.map((p, i) => (
                      <Cell
                          key={`hr-${i}`}
                          fill={hourPeak > 0 && p.value === hourPeak ? colors.accent : colors.tertiary}
                      />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <ReportTable
            loading={loading}
            rowKey={(row) => String(row.doctorId ?? row.doctor ?? JSON.stringify(row))}
            data={rows}
            columns={columns.map((c) => ({
              title: c.title,
              dataIndex: c.key,
              render: (v: unknown) =>
                  typeof v === 'number' ? formatNumber(v) : v == null ? '—' : String(v),
            }))}
        />

        {(data?.calculationHints?.length ?? 0) > 0 && (
            <CalculationHint items={data!.calculationHints} />
        )}
      </div>
  );
}

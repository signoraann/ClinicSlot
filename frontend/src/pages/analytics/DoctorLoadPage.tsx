import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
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
import { chartTheme, shadeAt } from '@/components/analytics/chartTheme';
import { MetricCard } from '@/components/analytics/MetricCard';
import { ReportTable } from '@/components/analytics/ReportTable';
import { ErrorAlert } from '@/components/ErrorAlert';
import { PageHeader } from '@/components/PageHeader';
import type { PeriodFilter } from '@/types';
import { chartPoints, findSeries, inferColumns, rowsToRecords } from '@/utils/analytics';
import { defaultPeriod } from '@/utils/dates';
import { formatNumber } from '@/utils/format';

export function DoctorLoadPage() {
  const [filter, setFilter] = useState<PeriodFilter>(defaultPeriod());

  const query = useQuery({
    queryKey: ['analytics', 'doctor-load', filter.dateFrom, filter.dateTo],
    queryFn: () => analyticsApi.getDoctorLoadAnalytics(filter),
  });

  const data = query.data;
  const loading = query.isLoading;
  const byDoctor = chartPoints(findSeries(data, 'byDoctor'));
  const byHour = chartPoints(findSeries(data, 'byHour'));
  const rows = rowsToRecords(data);
  const columns = inferColumns(rows);
  const { colors, grid, axis, tooltip, barRadiusHorizontal } = chartTheme;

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
          loading={loading}
          empty={!byDoctor.length}
          className="full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDoctor} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid {...grid} />
              <XAxis type="number" domain={[0, 100]} {...axis} />
              <YAxis type="category" dataKey="label" width={120} {...axis} />
              <Tooltip {...tooltip} formatter={(v) => `${formatNumber(Number(v))} %`} />
              <Bar dataKey="value" name="Загрузка" radius={barRadiusHorizontal}>
                {byDoctor.map((_, i) => (
                  <Cell key={`doc-${i}`} fill={shadeAt(i)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={findSeries(data, 'byHour')?.title || 'Записи по часам'}
          loading={loading}
          empty={!byHour.length}
          className="full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={byHour}>
              <defs>
                <linearGradient id="loadHourFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.secondary} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={colors.secondary} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid {...grid} />
              <XAxis dataKey="label" {...axis} />
              <YAxis allowDecimals={false} {...axis} />
              <Tooltip {...tooltip} />
              <Area
                type="monotone"
                dataKey="value"
                name="Записи"
                stroke={colors.primary}
                strokeWidth={2}
                fill="url(#loadHourFill)"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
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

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
import { ErrorAlert } from '@/components/ErrorAlert';
import { PageHeader } from '@/components/PageHeader';
import type { PeriodFilter } from '@/types';
import { chartPoints, findSeries } from '@/utils/analytics';
import { defaultPeriod } from '@/utils/dates';
import { formatNumber } from '@/utils/format';

export function WaitingTimePage() {
  const [filter, setFilter] = useState<PeriodFilter>(defaultPeriod());

  const query = useQuery({
    queryKey: ['analytics', 'waiting-time', filter.dateFrom, filter.dateTo],
    queryFn: () => analyticsApi.getWaitingTimeAnalytics(filter),
  });

  const data = query.data;
  const loading = query.isLoading;
  const byHour = chartPoints(findSeries(data, 'byHour'));
  const byDoctor = chartPoints(findSeries(data, 'byDoctor'));
  const distribution = chartPoints(findSeries(data, 'distribution'));
  const { colors, grid, axis, tooltip, barRadius, barRadiusHorizontal } = chartTheme;

  return (
    <div className="page-shell">
      <PageHeader
        title="Время ожидания и пики"
        description="Сколько ждут после регистрации и когда возникают очереди. Учитываются только записи с checked_in_at и started_at."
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
          title={findSeries(data, 'byHour')?.title || 'Ожидание по часам дня'}
          loading={loading}
          empty={!byHour.length}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={byHour}>
              <defs>
                <linearGradient id="waitHourFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.primary} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={colors.primary} stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid {...grid} />
              <XAxis dataKey="label" {...axis} />
              <YAxis {...axis} />
              <Tooltip {...tooltip} formatter={(v) => `${formatNumber(Number(v))} мин`} />
              <Area
                type="monotone"
                dataKey="value"
                name="Ср. ожидание"
                stroke={colors.accent}
                strokeWidth={2}
                fill="url(#waitHourFill)"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={findSeries(data, 'byDoctor')?.title || 'По врачам, мин'}
          loading={loading}
          empty={!byDoctor.length}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDoctor} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid {...grid} />
              <XAxis type="number" {...axis} />
              <YAxis type="category" dataKey="label" width={110} {...axis} />
              <Tooltip {...tooltip} formatter={(v) => `${formatNumber(Number(v))} мин`} />
              <Bar dataKey="value" name="Ср. ожидание" radius={barRadiusHorizontal}>
                {byDoctor.map((_, i) => (
                  <Cell key={`wd-${i}`} fill={shadeAt(i)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {(distribution.length > 0 || loading) && (
          <ChartCard
            title={findSeries(data, 'distribution')?.title || 'Распределение ожидания'}
            loading={loading}
            empty={!distribution.length}
            className="full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distribution}>
                <CartesianGrid {...grid} />
                <XAxis dataKey="label" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip {...tooltip} />
                <Bar dataKey="value" name="Число приёмов" radius={barRadius}>
                  {distribution.map((_, i) => (
                    <Cell key={`dist-${i}`} fill={shadeAt(i)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      {(data?.calculationHints?.length ?? 0) > 0 && (
        <CalculationHint items={data!.calculationHints} />
      )}
    </div>
  );
}

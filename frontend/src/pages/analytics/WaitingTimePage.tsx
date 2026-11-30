import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { analyticsApi } from '@/api';
import { AnalyticsFilters } from '@/components/analytics/AnalyticsFilters';
import { CalculationHint } from '@/components/analytics/CalculationHint';
import { ChartCard } from '@/components/analytics/ChartCard';
import { chartTheme } from '@/components/analytics/chartTheme';
import { MetricCard } from '@/components/analytics/MetricCard';
import { RankedBars, rankedHeight } from '@/components/analytics/RankedBars';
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

  /** Обрезаем часы без приёмов по краям, нули внутри превращаем в разрывы линии. */
  const hourly = (() => {
    const values = byHour.map((p) => p.value ?? 0);
    const first = values.findIndex((v) => v > 0);
    if (first === -1) return [];
    const last = values.length - 1 - [...values].reverse().findIndex((v) => v > 0);
    return byHour.slice(first, last + 1).map((p) => ({ ...p, value: p.value ? p.value : null }));
  })();

  const showDistribution = distribution.length > 0 || loading;
  const chartHeight = rankedHeight(byDoctor.length);
  const { colors, grid, axis, tooltip, barRadius } = chartTheme;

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
              subtitle="В какие часы очередь растёт: среднее ожидание после регистрации"
              loading={loading}
              empty={!hourly.length}
              className="full"
              height={280}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourly} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid {...grid} />
                <XAxis dataKey="label" {...axis} />
                <YAxis {...axis} />
                <Tooltip {...tooltip} formatter={(v) => `${formatNumber(Number(v))} мин`} />
                <Line
                    type="linear"
                    dataKey="value"
                    name="Ср. ожидание"
                    stroke={colors.primary}
                    strokeWidth={3}
                    connectNulls={false}
                    dot={{ r: 3, fill: colors.primary, strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
              title={findSeries(data, 'byDoctor')?.title || 'По врачам, мин'}
              subtitle="У каких врачей пациенты ждут дольше всего"
              loading={loading}
              empty={!byDoctor.length}
              className={showDistribution ? 'span-7' : 'full'}
              height={chartHeight}
          >
            <RankedBars data={byDoctor} name="Ср. ожидание" unit=" мин" />
          </ChartCard>

          {showDistribution && (
              <ChartCard
                  title={findSeries(data, 'distribution')?.title || 'Распределение ожидания'}
                  subtitle="Сколько приёмов приходится на каждый интервал ожидания"
                  loading={loading}
                  empty={!distribution.length}
                  className="span-5"
                  height={chartHeight}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                      data={distribution}
                      barCategoryGap="8%"
                      margin={{ top: 16, right: 0, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid {...grid} />
                    <XAxis dataKey="label" {...axis} />
                    <YAxis allowDecimals={false} {...axis} />
                    <Tooltip {...tooltip} />
                    <Bar dataKey="value" name="Число приёмов" fill={colors.primary} radius={barRadius} />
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

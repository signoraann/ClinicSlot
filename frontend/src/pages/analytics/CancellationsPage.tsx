import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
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

export function CancellationsPage() {
  const [filter, setFilter] = useState<PeriodFilter>(defaultPeriod());

  const query = useQuery({
    queryKey: ['analytics', 'cancellations', filter.dateFrom, filter.dateTo],
    queryFn: () => analyticsApi.getCancellationsAnalytics(filter),
  });

  const data = query.data;
  const loading = query.isLoading;
  const byReason = chartPoints(findSeries(data, 'byReason'));
  const byWeek = chartPoints(findSeries(data, 'byWeek'));
  const bySpecialty = chartPoints(findSeries(data, 'bySpecialty'));
  const chartHeight = rankedHeight(Math.max(byReason.length, bySpecialty.length));
  const { colors, grid, axis, tooltip } = chartTheme;

  return (
      <div className="page-shell">
        <PageHeader
            title="Отмены и неявки"
            description="Сколько записей теряется и по каким причинам."
        />
        <AnalyticsFilters value={filter} onChange={setFilter} showSpecialty={false} />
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
          {(byWeek.length > 0 || loading) && (
              <ChartCard
                  title={findSeries(data, 'byWeek')?.title || 'Динамика по неделям'}
                  subtitle="Растёт ли число потерянных записей"
                  loading={loading}
                  empty={!byWeek.length}
                  className="full"
                  height={260}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={byWeek} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid {...grid} />
                    <XAxis dataKey="label" {...axis} />
                    <YAxis allowDecimals={false} {...axis} />
                    <Tooltip {...tooltip} />
                    <Line
                        type="linear"
                        dataKey="value"
                        name="Потери"
                        stroke={colors.loss}
                        strokeWidth={3}
                        dot={{ r: 3, fill: colors.loss, strokeWidth: 0 }}
                        activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
          )}

          <ChartCard
              title={findSeries(data, 'byReason')?.title || 'По причинам'}
              subtitle="Почему записи отменяются"
              loading={loading}
              empty={!byReason.length}
              className="span-5"
              height={chartHeight}
          >
            <RankedBars data={byReason} name="Кол-во" labelWidth={160} />
          </ChartCard>

          <ChartCard
              title={findSeries(data, 'bySpecialty')?.title || 'По специальностям'}
              subtitle="В каких направлениях теряется больше всего записей"
              loading={loading}
              empty={!bySpecialty.length}
              className="span-7"
              height={chartHeight}
          >
            <RankedBars data={bySpecialty} name="Кол-во" labelWidth={160} />
          </ChartCard>
        </div>

        {(data?.calculationHints?.length ?? 0) > 0 && (
            <CalculationHint items={data!.calculationHints} />
        )}
      </div>
  );
}

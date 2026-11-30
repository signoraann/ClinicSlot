import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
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
  const { colors, grid, axis, tooltip, barRadius } = chartTheme;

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
        <ChartCard
          title={findSeries(data, 'byReason')?.title || 'По причинам'}
          loading={loading}
          empty={!byReason.length}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={byReason}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={2}
              >
                {byReason.map((_, i) => (
                  <Cell key={`rs-${i}`} fill={shadeAt(i)} stroke="#fff" strokeWidth={1} />
                ))}
              </Pie>
              <Tooltip {...tooltip} formatter={(v) => formatNumber(Number(v))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={findSeries(data, 'bySpecialty')?.title || 'По специальностям'}
          loading={loading}
          empty={!bySpecialty.length}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bySpecialty}>
              <CartesianGrid {...grid} />
              <XAxis dataKey="label" interval={0} angle={-15} textAnchor="end" height={70} {...axis} />
              <YAxis allowDecimals={false} {...axis} />
              <Tooltip {...tooltip} />
              <Bar dataKey="value" name="Кол-во" radius={barRadius}>
                {bySpecialty.map((_, i) => (
                  <Cell key={`cs-${i}`} fill={shadeAt(i)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {(byWeek.length > 0 || loading) && (
          <ChartCard
            title={findSeries(data, 'byWeek')?.title || 'Динамика по неделям'}
            loading={loading}
            empty={!byWeek.length}
            className="full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={byWeek}>
                <CartesianGrid {...grid} />
                <XAxis dataKey="label" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip {...tooltip} />
                <Line
                  type="monotone"
                  dataKey="value"
                  name="Потери"
                  stroke={colors.loss}
                  strokeWidth={2}
                  dot={{ r: 3, fill: colors.loss }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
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

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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

export function ServicesPage() {
  const [filter, setFilter] = useState<PeriodFilter>(defaultPeriod());

  const query = useQuery({
    queryKey: ['analytics', 'services', filter.dateFrom, filter.dateTo],
    queryFn: () => analyticsApi.getServicesAnalytics(filter),
  });

  const data = query.data;
  const loading = query.isLoading;
  const topServices = chartPoints(findSeries(data, 'topServices'));
  const bySpecialty = chartPoints(findSeries(data, 'bySpecialty'));
  const { grid, axis, tooltip, barRadiusHorizontal } = chartTheme;

  return (
    <div className="page-shell">
      <PageHeader
        title="Услуги и специальности"
        description="Что наиболее востребовано: услуги, специальности и фактическая длительность."
      />
      <AnalyticsFilters value={filter} onChange={setFilter} showSpecialty={false} showService={false} />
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
          title={findSeries(data, 'topServices')?.title || 'Топ услуг'}
          loading={loading}
          empty={!topServices.length}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topServices} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid {...grid} />
              <XAxis type="number" allowDecimals={false} {...axis} />
              <YAxis type="category" dataKey="label" width={110} {...axis} />
              <Tooltip {...tooltip} />
              <Bar dataKey="value" name="Приёмы" radius={barRadiusHorizontal}>
                {topServices.map((_, i) => (
                  <Cell key={`svc-${i}`} fill={shadeAt(i)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={findSeries(data, 'bySpecialty')?.title || 'По специальностям'}
          loading={loading}
          empty={!bySpecialty.length}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={bySpecialty}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                outerRadius={100}
                paddingAngle={2}
              >
                {bySpecialty.map((_, i) => (
                  <Cell key={`spec-${i}`} fill={shadeAt(i)} stroke="#fff" strokeWidth={1} />
                ))}
              </Pie>
              <Tooltip {...tooltip} formatter={(v) => formatNumber(Number(v))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {(data?.calculationHints?.length ?? 0) > 0 && (
        <CalculationHint items={data!.calculationHints} />
      )}
    </div>
  );
}

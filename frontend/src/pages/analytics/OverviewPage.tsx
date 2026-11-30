import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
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

export function OverviewPage() {
  const [filter, setFilter] = useState<PeriodFilter>(defaultPeriod());

  const query = useQuery({
    queryKey: ['analytics', 'overview', filter.dateFrom, filter.dateTo],
    queryFn: () => analyticsApi.getOverviewAnalytics(filter),
  });

  const data = query.data;
  const loading = query.isLoading;
  const weekly = chartPoints(findSeries(data, 'byWeek'), 'completed');
  const bySpecialty = chartPoints(findSeries(data, 'bySpecialty'));
  const byWeekday = chartPoints(findSeries(data, 'byWeekday'));
  const { colors, grid, axis, tooltip, barRadius } = chartTheme;

  return (
    <div className="page-shell">
      <PageHeader
        title="Обзор потока пациентов"
        description="Как меняется поток записей и загрузка учреждения за период."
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
          title={findSeries(data, 'byWeek')?.title || 'Динамика по неделям'}
          loading={loading}
          empty={!weekly.length}
          className="full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weekly}>
              <defs>
                <linearGradient id="ovAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.primary} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={colors.primary} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid {...grid} />
              <XAxis dataKey="label" {...axis} />
              <YAxis allowDecimals={false} {...axis} />
              <Tooltip {...tooltip} formatter={(v) => formatNumber(Number(v))} />
              <Legend />
              <Area
                type="monotone"
                dataKey="value"
                name="Записи"
                stroke={colors.accent}
                strokeWidth={2}
                fill="url(#ovAreaFill)"
                activeDot={{ r: 4 }}
              />
              {weekly.some((p) => p.value2 != null) && (
                <Area
                  type="monotone"
                  dataKey="value2"
                  name="Состоявшиеся"
                  stroke={colors.secondary}
                  strokeWidth={2}
                  fill={colors.tertiary}
                  fillOpacity={0.35}
                  activeDot={{ r: 4 }}
                />
              )}
            </AreaChart>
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
                innerRadius={55}
                outerRadius={95}
                paddingAngle={2}
              >
                {bySpecialty.map((_, i) => (
                  <Cell key={`sp-${i}`} fill={shadeAt(i)} stroke="#fff" strokeWidth={1} />
                ))}
              </Pie>
              <Tooltip {...tooltip} formatter={(v) => formatNumber(Number(v))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={findSeries(data, 'byWeekday')?.title || 'По дням недели'}
          loading={loading}
          empty={!byWeekday.length}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byWeekday}>
              <CartesianGrid {...grid} />
              <XAxis dataKey="label" {...axis} />
              <YAxis allowDecimals={false} {...axis} />
              <Tooltip {...tooltip} />
              <Bar dataKey="value" name="Записи" radius={barRadius}>
                {byWeekday.map((_, i) => (
                  <Cell key={`wd-${i}`} fill={shadeAt(i)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {(data?.calculationHints?.length ?? 0) > 0 && (
        <CalculationHint items={data!.calculationHints} />
      )}
    </div>
  );
}

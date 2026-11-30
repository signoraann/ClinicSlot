import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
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
  const weekly = chartPoints(findSeries(data, 'byWeek'), 'completed').map((p) => ({
    ...p,
    label: String(p.label).replace(/^\d{4}-W0?/, 'нед. '),
  }));
  const bySpecialty = [...chartPoints(findSeries(data, 'bySpecialty'))].sort(
      (a, b) => (b.value ?? 0) - (a.value ?? 0),
  );
  const byWeekday = chartPoints(findSeries(data, 'byWeekday'));
  const weekdayPeak = Math.max(0, ...byWeekday.map((p) => p.value ?? 0));
  const { colors, grid, axis, tooltip, barRadius, barRadiusHorizontal } = chartTheme;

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
              subtitle="Сколько записей оформлено и сколько приёмов реально состоялось"
              loading={loading}
              empty={!weekly.length}
              className="full"
              height={300}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly} margin={{ top: 4, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid {...grid} />
                <XAxis dataKey="label" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip {...tooltip} formatter={(v) => formatNumber(Number(v))} />
                <Legend verticalAlign="top" align="left" iconType="plainline" height={28} />
                <Line
                    type="linear"
                    dataKey="value"
                    name="Записи"
                    stroke={colors.secondary}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                />
                {weekly.some((p) => p.value2 != null) && (
                    <Line
                        type="linear"
                        dataKey="value2"
                        name="Состоявшиеся"
                        stroke={colors.primary}
                        strokeWidth={3}
                        dot={{ r: 3, fill: colors.primary, strokeWidth: 0 }}
                        activeDot={{ r: 5 }}
                    />
                )}
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
              title={findSeries(data, 'bySpecialty')?.title || 'По специальностям'}
              subtitle="Какие направления формируют основной спрос"
              loading={loading}
              empty={!bySpecialty.length}
              className="span-7"
              height={Math.max(260, bySpecialty.length * 34)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                  data={bySpecialty}
                  layout="vertical"
                  margin={{ top: 0, right: 36, left: 0, bottom: 0 }}
              >
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="label" width={170} {...axis} />
                <Tooltip {...tooltip} formatter={(v) => formatNumber(Number(v))} />
                <Bar dataKey="value" name="Записи" radius={barRadiusHorizontal} barSize={18}>
                  {bySpecialty.map((_, i) => (
                      <Cell key={`sp-${i}`} fill={i === 0 ? colors.accent : colors.primary} />
                  ))}
                  <LabelList dataKey="value" position="right" fill={colors.axis} fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
              title={findSeries(data, 'byWeekday')?.title || 'По дням недели'}
              subtitle="В какие дни нагрузка на регистратуру максимальна"
              loading={loading}
              empty={!byWeekday.length}
              className="span-5"
              height={Math.max(260, bySpecialty.length * 34)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byWeekday} margin={{ top: 16, right: 0, left: -16, bottom: 0 }}>
                <CartesianGrid {...grid} />
                <XAxis dataKey="label" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip {...tooltip} />
                <Bar dataKey="value" name="Записи" radius={barRadius}>
                  {byWeekday.map((p, i) => (
                      <Cell
                          key={`wd-${i}`}
                          fill={weekdayPeak > 0 && p.value === weekdayPeak ? colors.accent : colors.tertiary}
                      />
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

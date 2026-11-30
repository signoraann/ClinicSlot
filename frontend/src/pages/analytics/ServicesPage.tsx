import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/api';
import { AnalyticsFilters } from '@/components/analytics/AnalyticsFilters';
import { CalculationHint } from '@/components/analytics/CalculationHint';
import { ChartCard } from '@/components/analytics/ChartCard';
import { MetricCard } from '@/components/analytics/MetricCard';
import { RankedBars, rankedHeight } from '@/components/analytics/RankedBars';
import { ErrorAlert } from '@/components/ErrorAlert';
import { PageHeader } from '@/components/PageHeader';
import type { PeriodFilter } from '@/types';
import { chartPoints, findSeries } from '@/utils/analytics';
import { defaultPeriod } from '@/utils/dates';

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
  const chartHeight = rankedHeight(Math.max(topServices.length, bySpecialty.length));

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
              subtitle="Какие услуги заказывают чаще всего"
              loading={loading}
              empty={!topServices.length}
              className="span-7"
              height={chartHeight}
          >
            <RankedBars data={topServices} name="Приёмы" labelWidth={180} />
          </ChartCard>

          <ChartCard
              title={findSeries(data, 'bySpecialty')?.title || 'По специальностям'}
              subtitle="Какие направления формируют основной объём приёмов"
              loading={loading}
              empty={!bySpecialty.length}
              className="span-5"
              height={chartHeight}
          >
            <RankedBars data={bySpecialty} name="Приёмы" labelWidth={140} />
          </ChartCard>
        </div>

        {(data?.calculationHints?.length ?? 0) > 0 && (
            <CalculationHint items={data!.calculationHints} />
        )}
      </div>
  );
}

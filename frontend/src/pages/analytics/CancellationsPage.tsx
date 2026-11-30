import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Bar,
    BarChart,
    CartesianGrid,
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
import { RankedBars, rankedHeight } from '@/components/analytics/RankedBars';
import { ErrorAlert } from '@/components/ErrorAlert';
import { PageHeader } from '@/components/PageHeader';
import type { PeriodFilter } from '@/types';
import { chartPoints, findSeries } from '@/utils/analytics';
import { defaultPeriod } from '@/utils/dates';

interface LossRow {
    key: string;
    label: string;
    cancelled: number;
    noShow: number;
    total: number;
}

/** Бэкенд отдаёт точки вида «Терапия|NO_SHOW» или «2026-W45|CANCELLED»: сводим их в строки с двумя типами потерь. */
function splitLosses(
    points: Array<{ label: string; value?: number | null }>,
    formatLabel: (key: string) => string = (key) => key,
): LossRow[] {
    const rows = new Map<string, LossRow>();
    for (const p of points) {
        const parts = String(p.label).split('|');
        const key = parts[0] ?? '';
        const kind = parts[1] ?? '';
        const row = rows.get(key) ?? {
            key,
            label: formatLabel(key),
            cancelled: 0,
            noShow: 0,
            total: 0,
        };
        const value = p.value ?? 0;
        if (kind === 'NO_SHOW') {
            row.noShow += value;
        } else {
            row.cancelled += value;
        }
        row.total = row.cancelled + row.noShow;
        rows.set(key, row);
    }
    return [...rows.values()];
}

export function CancellationsPage() {
    const [filter, setFilter] = useState<PeriodFilter>(defaultPeriod());

    const query = useQuery({
        queryKey: ['analytics', 'cancellations', filter.dateFrom, filter.dateTo],
        queryFn: () => analyticsApi.getCancellationsAnalytics(filter),
    });

    const data = query.data;
    const loading = query.isLoading;
    const byReason = chartPoints(findSeries(data, 'byReason'));

    const byWeek = splitLosses(chartPoints(findSeries(data, 'byWeek')), (key) =>
        key.replace(/^\d{4}-W0?/, 'нед. '),
    ).sort((a, b) => a.key.localeCompare(b.key));

    const bySpecialty = splitLosses(chartPoints(findSeries(data, 'bySpecialty'))).sort(
        (a, b) => b.total - a.total,
    );

    const reasonHeight = rankedHeight(byReason.length);
    const specialtyHeight = rankedHeight(bySpecialty.length);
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
                        title="Динамика по неделям"
                        subtitle="Растёт ли число потерянных записей: отмены и неявки по неделям"
                        loading={loading}
                        empty={!byWeek.length}
                        className="full"
                        height={280}
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={byWeek} margin={{ top: 4, right: 12, left: -12, bottom: 0 }}>
                                <CartesianGrid {...grid} />
                                <XAxis dataKey="label" {...axis} />
                                <YAxis allowDecimals={false} {...axis} />
                                <Tooltip {...tooltip} />
                                <Legend verticalAlign="top" align="left" iconType="plainline" height={28} />
                                <Line
                                    type="linear"
                                    dataKey="cancelled"
                                    name="Отмены"
                                    stroke={colors.loss}
                                    strokeWidth={3}
                                    dot={{ r: 3, fill: colors.loss, strokeWidth: 0 }}
                                    activeDot={{ r: 5 }}
                                />
                                <Line
                                    type="linear"
                                    dataKey="noShow"
                                    name="Неявки"
                                    stroke={colors.primary}
                                    strokeWidth={2}
                                    dot={{ r: 3, fill: colors.primary, strokeWidth: 0 }}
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
                    height={reasonHeight}
                >
                    <RankedBars data={byReason} name="Кол-во" labelWidth={160} />
                </ChartCard>

                <ChartCard
                    title="Потери по специальностям"
                    subtitle="Число потерянных записей: отмены и неявки"
                    loading={loading}
                    empty={!bySpecialty.length}
                    className="span-7"
                    height={specialtyHeight}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={bySpecialty}
                            layout="vertical"
                            barCategoryGap="28%"
                            margin={{ top: 4, right: 24, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid {...grid} horizontal={false} vertical />
                            <XAxis type="number" allowDecimals={false} {...axis} />
                            <YAxis type="category" dataKey="label" width={150} {...axis} />
                            <Tooltip {...tooltip} />
                            <Legend verticalAlign="top" align="left" iconType="square" height={28} />
                            <Bar dataKey="cancelled" name="Отмены" stackId="loss" fill={colors.loss} />
                            <Bar dataKey="noShow" name="Неявки" stackId="loss" fill={colors.primary} />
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

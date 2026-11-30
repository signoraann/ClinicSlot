import dayjs, { type Dayjs } from 'dayjs';
import type { PeriodFilter } from '@/types';

export function defaultPeriod(days = 28): PeriodFilter {
  const dateTo = dayjs().startOf('day');
  const dateFrom = dateTo.subtract(days - 1, 'day');
  return {
    dateFrom: dateFrom.format('YYYY-MM-DD'),
    dateTo: dateTo.format('YYYY-MM-DD'),
  };
}

export function toPeriod(
  range: [Dayjs, Dayjs] | null,
  extra?: Partial<PeriodFilter>,
): PeriodFilter {
  const base = defaultPeriod();
  if (!range) return { ...base, ...extra };
  return {
    dateFrom: range[0].format('YYYY-MM-DD'),
    dateTo: range[1].format('YYYY-MM-DD'),
    ...extra,
  };
}

export function periodToRange(filter: PeriodFilter): [Dayjs, Dayjs] {
  return [dayjs(filter.dateFrom), dayjs(filter.dateTo)];
}

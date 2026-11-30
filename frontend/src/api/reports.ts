import { apiBlob, apiRequest } from './client';
import type { PeriodFilter, ReportResult, ReportType } from '@/types';

export function generateReport(type: ReportType, filter: PeriodFilter) {
  return apiRequest<ReportResult>(`/reports/${type}`, {
    params: {
      dateFrom: filter.dateFrom,
      dateTo: filter.dateTo,
    },
  });
}

export function downloadReportCsv(type: ReportType, filter: PeriodFilter) {
  return apiBlob(`/reports/${type}/export.csv`, {
    dateFrom: filter.dateFrom,
    dateTo: filter.dateTo,
  });
}

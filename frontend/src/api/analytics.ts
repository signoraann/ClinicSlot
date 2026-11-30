import { apiRequest } from './client';
import type { AnalyticsPanel, PeriodFilter } from '@/types';

export function getOverviewAnalytics(filter: PeriodFilter) {
  return apiRequest<AnalyticsPanel>('/analytics/overview', {
    params: { dateFrom: filter.dateFrom, dateTo: filter.dateTo },
  });
}

export function getDoctorLoadAnalytics(filter: PeriodFilter) {
  return apiRequest<AnalyticsPanel>('/analytics/doctor-load', {
    params: { dateFrom: filter.dateFrom, dateTo: filter.dateTo },
  });
}

export function getServicesAnalytics(filter: PeriodFilter) {
  return apiRequest<AnalyticsPanel>('/analytics/services', {
    params: { dateFrom: filter.dateFrom, dateTo: filter.dateTo },
  });
}

export function getCancellationsAnalytics(filter: PeriodFilter) {
  return apiRequest<AnalyticsPanel>('/analytics/cancellations', {
    params: { dateFrom: filter.dateFrom, dateTo: filter.dateTo },
  });
}

export function getWaitingTimeAnalytics(filter: PeriodFilter) {
  return apiRequest<AnalyticsPanel>('/analytics/waiting-time', {
    params: { dateFrom: filter.dateFrom, dateTo: filter.dateTo },
  });
}

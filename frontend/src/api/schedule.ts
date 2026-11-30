import { apiRequest } from './client';
import type { ScheduleExceptionDto, ScheduleRuleDto, SlotDto } from '@/types';

export function listScheduleRules(doctorId: number) {
  return apiRequest<ScheduleRuleDto[]>('/schedule/rules', { params: { doctorId } });
}

export function createScheduleRule(data: {
  doctorId: number;
  weekday: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  validFrom: string;
  validTo?: string | null;
}) {
  return apiRequest<ScheduleRuleDto>('/schedule/rules', { method: 'POST', body: data });
}

export function updateScheduleRule(
  id: number,
  data: {
    doctorId: number;
    weekday: number;
    startTime: string;
    endTime: string;
    slotMinutes: number;
    validFrom: string;
    validTo?: string | null;
  },
) {
  return apiRequest<ScheduleRuleDto>(`/schedule/rules/${id}`, { method: 'PUT', body: data });
}

export function deleteScheduleRule(id: number) {
  return apiRequest<void>(`/schedule/rules/${id}`, { method: 'DELETE' });
}

export function listScheduleExceptions(doctorId: number) {
  return apiRequest<ScheduleExceptionDto[]>('/schedule/exceptions', { params: { doctorId } });
}

export function createScheduleException(data: {
  doctorId: number;
  date: string;
  type: string;
  startTime?: string | null;
  endTime?: string | null;
  reason?: string;
  cancelAppointments?: boolean;
  cancellationReasonId?: number;
}) {
  return apiRequest<ScheduleExceptionDto>('/schedule/exceptions', { method: 'POST', body: data });
}

export function deleteScheduleException(id: number) {
  return apiRequest<void>(`/schedule/exceptions/${id}`, { method: 'DELETE' });
}

export function generateSlots(data: { doctorId: number; from: string; to: string }) {
  return apiRequest<{ created: number }>('/schedule/slots/generate', { method: 'POST', body: data });
}

export function listSlots(params: { doctorId: number; from: string; to: string }) {
  return apiRequest<SlotDto[]>('/schedule/slots', { params });
}

import { apiRequest } from './client';
import type {
  AppointmentDto,
  CancelAppointmentRequest,
  CreateAppointmentRequest,
  PageResponse,
  RescheduleAppointmentRequest,
} from '@/types';

export function listAppointments(params: {
  page?: number;
  size?: number;
  patientId?: number;
  doctorId?: number;
  status?: string;
  from?: string;
  to?: string;
}) {
  return apiRequest<PageResponse<AppointmentDto>>('/appointments', { params });
}

export function getAppointment(id: number) {
  return apiRequest<AppointmentDto>(`/appointments/${id}`);
}

export function createAppointment(data: CreateAppointmentRequest) {
  return apiRequest<AppointmentDto>('/appointments', { method: 'POST', body: data });
}

export function cancelAppointment(id: number, data: CancelAppointmentRequest) {
  return apiRequest<AppointmentDto>(`/appointments/${id}/cancel`, { method: 'POST', body: data });
}

export function rescheduleAppointment(id: number, data: RescheduleAppointmentRequest) {
  return apiRequest<AppointmentDto>(`/appointments/${id}/reschedule`, { method: 'POST', body: data });
}

export function confirmAppointment(id: number) {
  return apiRequest<AppointmentDto>(`/appointments/${id}/confirm`, { method: 'POST' });
}

export function checkInAppointment(id: number) {
  return apiRequest<AppointmentDto>(`/appointments/${id}/check-in`, { method: 'POST' });
}

export function markNoShow(id: number) {
  return apiRequest<AppointmentDto>(`/appointments/${id}/no-show`, { method: 'POST' });
}

export function startAppointment(id: number) {
  return apiRequest<AppointmentDto>(`/appointments/${id}/start`, { method: 'POST' });
}

export function completeAppointment(id: number) {
  return apiRequest<AppointmentDto>(`/appointments/${id}/complete`, { method: 'POST' });
}

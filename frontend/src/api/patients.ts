import { apiRequest } from './client';
import type { PageResponse, PatientDto, PatientRequest } from '@/types';

export function listPatients(params: {
  page?: number;
  size?: number;
  q?: string;
  activeOnly?: boolean;
}) {
  return apiRequest<PageResponse<PatientDto>>('/patients', { params });
}

export function getPatient(id: number) {
  return apiRequest<PatientDto>(`/patients/${id}`);
}

export function createPatient(data: PatientRequest) {
  return apiRequest<PatientDto>('/patients', { method: 'POST', body: data });
}

export function updatePatient(id: number, data: PatientRequest) {
  return apiRequest<PatientDto>(`/patients/${id}`, { method: 'PUT', body: data });
}

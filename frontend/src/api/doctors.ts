import { apiRequest } from './client';
import type { DoctorDto, DoctorRequest } from '@/types';

export function listDoctors(params?: { specialtyId?: number; activeOnly?: boolean }) {
  return apiRequest<DoctorDto[]>('/doctors', { params });
}

export function listDoctorCatalog(specialtyId?: number) {
  return apiRequest<DoctorDto[]>('/doctors/catalog', { params: { specialtyId } });
}

export function getDoctor(id: number) {
  return apiRequest<DoctorDto>(`/doctors/${id}`);
}

export function createDoctor(data: DoctorRequest) {
  return apiRequest<DoctorDto>('/doctors', { method: 'POST', body: data });
}

export function updateDoctor(id: number, data: DoctorRequest) {
  return apiRequest<DoctorDto>(`/doctors/${id}`, { method: 'PUT', body: data });
}

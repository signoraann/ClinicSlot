import { apiRequest } from './client';
import type { CabinetDto, CancellationReasonDto, ServiceDto, SpecialtyDto } from '@/types';

export function listSpecialties(params?: { activeOnly?: boolean }) {
  return apiRequest<SpecialtyDto[]>('/references/specialties', {
    params: { activeOnly: params?.activeOnly ?? true },
  });
}

export function createSpecialty(data: { name: string }) {
  return apiRequest<SpecialtyDto>('/references/specialties', { method: 'POST', body: data });
}

export function updateSpecialty(id: number, data: { name: string }) {
  return apiRequest<SpecialtyDto>(`/references/specialties/${id}`, { method: 'PUT', body: data });
}

export function deactivateSpecialty(id: number) {
  return apiRequest<SpecialtyDto>(`/references/specialties/${id}`, { method: 'DELETE' });
}

export function listCabinets(params?: { activeOnly?: boolean }) {
  return apiRequest<CabinetDto[]>('/references/cabinets', {
    params: { activeOnly: params?.activeOnly ?? true },
  });
}

export function createCabinet(data: { number: string; floor?: number | null }) {
  return apiRequest<CabinetDto>('/references/cabinets', { method: 'POST', body: data });
}

export function updateCabinet(id: number, data: { number: string; floor?: number | null }) {
  return apiRequest<CabinetDto>(`/references/cabinets/${id}`, { method: 'PUT', body: data });
}

export function deactivateCabinet(id: number) {
  return apiRequest<CabinetDto>(`/references/cabinets/${id}`, { method: 'DELETE' });
}

export function listServices(params?: { activeOnly?: boolean; specialtyId?: number }) {
  return apiRequest<ServiceDto[]>('/references/services', {
    params: {
      activeOnly: params?.activeOnly ?? true,
      specialtyId: params?.specialtyId,
    },
  });
}

export function createService(data: { name: string; specialtyId: number; durationMinutes: number }) {
  return apiRequest<ServiceDto>('/references/services', { method: 'POST', body: data });
}

export function updateService(
  id: number,
  data: { name: string; specialtyId: number; durationMinutes: number },
) {
  return apiRequest<ServiceDto>(`/references/services/${id}`, { method: 'PUT', body: data });
}

export function deactivateService(id: number) {
  return apiRequest<ServiceDto>(`/references/services/${id}`, { method: 'DELETE' });
}

export function listCancellationReasons(params?: { activeOnly?: boolean }) {
  return apiRequest<CancellationReasonDto[]>('/references/cancellation-reasons', {
    params: { activeOnly: params?.activeOnly ?? true },
  });
}

export function createCancellationReason(data: { name: string; initiator: string }) {
  return apiRequest<CancellationReasonDto>('/references/cancellation-reasons', {
    method: 'POST',
    body: data,
  });
}

export function updateCancellationReason(id: number, data: { name: string; initiator: string }) {
  return apiRequest<CancellationReasonDto>(`/references/cancellation-reasons/${id}`, {
    method: 'PUT',
    body: data,
  });
}

export function deactivateCancellationReason(id: number) {
  return apiRequest<CancellationReasonDto>(`/references/cancellation-reasons/${id}`, {
    method: 'DELETE',
  });
}

/** @deprecated lists are arrays from backend */
export function asList<T>(data: T[] | { content: T[] }): T[] {
  return Array.isArray(data) ? data : data.content;
}

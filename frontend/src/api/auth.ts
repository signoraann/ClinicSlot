import { apiRequest, ensureCsrf } from './client';
import type { AuthUser, ChangePasswordRequest, LoginRequest, RegisterPatientRequest } from '@/types';

export async function fetchCsrf(): Promise<void> {
  await ensureCsrf();
}

export function login(data: LoginRequest) {
  return apiRequest<AuthUser>('/auth/login', { method: 'POST', body: data });
}

export function logout() {
  return apiRequest<void>('/auth/logout', { method: 'POST' });
}

export function registerPatient(data: RegisterPatientRequest) {
  return apiRequest<AuthUser>('/auth/register', { method: 'POST', body: data });
}

export function getCurrentUser() {
  return apiRequest<AuthUser>('/auth/me');
}

export function changePassword(data: ChangePasswordRequest) {
  return apiRequest<void>('/auth/me/password', { method: 'POST', body: data });
}

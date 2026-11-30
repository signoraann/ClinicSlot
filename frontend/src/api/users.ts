import { apiRequest } from './client';
import type { CreateUserRequest, UpdateUserRequest, UserDto } from '@/types';

export function listUsers() {
  return apiRequest<UserDto[]>('/users');
}

export function getUser(id: number) {
  return apiRequest<UserDto>(`/users/${id}`);
}

export function createUser(data: CreateUserRequest) {
  return apiRequest<UserDto>('/users', { method: 'POST', body: data });
}

export function updateUser(id: number, data: UpdateUserRequest) {
  return apiRequest<UserDto>(`/users/${id}`, { method: 'PUT', body: data });
}

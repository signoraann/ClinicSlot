import type {
  AppointmentStatus,
  CancellationInitiator,
  CreatedChannel,
  Role,
  ScheduleExceptionType,
  SlotStatus,
} from './common';

export interface UserDto {
  id: number;
  username: string;
  role: Role;
  enabled: boolean;
  doctorId?: number | null;
  patientId?: number | null;
}

export interface AuthUser {
  id: number;
  username: string;
  role: Role;
  doctorId?: number | null;
  patientId?: number | null;
  displayName?: string;
}

export interface SpecialtyDto {
  id: number;
  name: string;
  active: boolean;
}

export interface CabinetDto {
  id: number;
  number: string;
  floor?: number | null;
  active: boolean;
}

export interface ServiceDto {
  id: number;
  name: string;
  specialtyId: number;
  specialtyName?: string;
  durationMinutes: number;
  active: boolean;
}

export interface CancellationReasonDto {
  id: number;
  name: string;
  initiator: CancellationInitiator;
  active: boolean;
}

export interface PatientDto {
  id: number;
  lastName: string;
  firstName: string;
  middleName?: string | null;
  birthDate?: string | null;
  phone?: string | null;
  active: boolean;
}

export interface PatientRequest {
  lastName: string;
  firstName: string;
  middleName?: string | null;
  birthDate?: string | null;
  phone?: string | null;
}

export interface DoctorDto {
  id: number;
  lastName: string;
  firstName: string;
  middleName?: string | null;
  specialtyId: number;
  specialtyName?: string;
  cabinetId?: number | null;
  cabinetNumber?: string | null;
  active: boolean;
}

export interface DoctorRequest {
  lastName: string;
  firstName: string;
  middleName?: string | null;
  specialtyId: number;
  cabinetId?: number | null;
  active?: boolean;
}

export interface SlotDto {
  id: number;
  doctorId: number;
  startAt: string;
  endAt: string;
  status: SlotStatus;
}

export interface AppointmentDto {
  id: number;
  patientId: number;
  patientName?: string;
  doctorId: number;
  doctorName?: string;
  slotId: number;
  startAt: string;
  endAt: string;
  serviceId: number;
  serviceName?: string;
  status: AppointmentStatus;
  statusDisplayName?: string;
  reason?: string | null;
  createdChannel: CreatedChannel;
  checkedInAt?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReasonId?: number | null;
  cancellationReasonName?: string | null;
  rescheduledFromId?: number | null;
  version: number;
}

export interface ScheduleRuleDto {
  id: number;
  doctorId: number;
  weekday: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  validFrom: string;
  validTo?: string | null;
}

export interface ScheduleExceptionDto {
  id: number;
  doctorId: number;
  date: string;
  type: ScheduleExceptionType;
  startTime?: string | null;
  endTime?: string | null;
  reason?: string | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterPatientRequest {
  username: string;
  password: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  birthDate?: string;
  phone?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface CreateAppointmentRequest {
  slotId: number;
  serviceId: number;
  patientId?: number;
  reason?: string;
}

export interface RescheduleAppointmentRequest {
  newSlotId: number;
  newServiceId?: number;
  cancellationReasonId: number;
  comment?: string;
}

export interface CancelAppointmentRequest {
  cancellationReasonId: number;
  comment?: string;
}

export interface CreateUserRequest {
  username: string;
  temporaryPassword: string;
  role: Role;
  doctorId?: number;
  patientId?: number;
}

export interface UpdateUserRequest {
  role?: Role;
  enabled?: boolean;
  doctorId?: number | null;
  patientId?: number | null;
}

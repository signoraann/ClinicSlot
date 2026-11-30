export type Role = 'ADMIN' | 'REGISTRAR' | 'DOCTOR' | 'PATIENT';

export type AppointmentStatus =
  | 'BOOKED'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export type SlotStatus = 'FREE' | 'BOOKED' | 'BLOCKED';

export type CreatedChannel = 'ONLINE' | 'REGISTRY';

export type CancellationInitiator = 'PATIENT' | 'CLINIC';

export type ScheduleExceptionType = 'DAY_OFF' | 'CUSTOM_HOURS';

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  fieldErrors?: ApiFieldError[] | Record<string, string>;
  timestamp?: string;
  path?: string;
}

export interface PeriodFilter {
  dateFrom: string;
  dateTo: string;
  specialtyId?: number;
  doctorId?: number;
  serviceId?: number;
}

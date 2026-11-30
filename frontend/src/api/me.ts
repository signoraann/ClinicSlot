import * as appointmentsApi from './appointments';
import * as scheduleApi from './schedule';
import type { AppointmentDto, PageResponse, SlotDto } from '@/types';

/** Backend has no /me/* resources — scope via appointments/schedule filters. */
export function myAppointments(params: {
  page?: number;
  size?: number;
  status?: string;
  from?: string;
  to?: string;
  patientId?: number;
  doctorId?: number;
}) {
  return appointmentsApi.listAppointments(params) as Promise<PageResponse<AppointmentDto>>;
}

export function mySchedule(params: { doctorId: number; from: string; to: string }) {
  return scheduleApi.listSlots(params) as Promise<SlotDto[]>;
}

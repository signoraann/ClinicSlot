import dayjs from 'dayjs';
import type { AppointmentStatus, Role } from '@/types';

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Администратор',
  REGISTRAR: 'Регистратор',
  DOCTOR: 'Врач',
  PATIENT: 'Пациент',
};

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  BOOKED: 'Записан',
  CONFIRMED: 'Подтверждён',
  CHECKED_IN: 'Зарегистрирован',
  IN_PROGRESS: 'На приёме',
  COMPLETED: 'Завершён',
  CANCELLED: 'Отменён',
  NO_SHOW: 'Неявка',
};

export const WEEKDAY_LABELS: Record<number, string> = {
  1: 'Пн',
  2: 'Вт',
  3: 'Ср',
  4: 'Чт',
  5: 'Пт',
  6: 'Сб',
  7: 'Вс',
};

export function fullName(parts: {
  lastName?: string | null;
  firstName?: string | null;
  middleName?: string | null;
}): string {
  return [parts.lastName, parts.firstName, parts.middleName].filter(Boolean).join(' ');
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  return dayjs(value).format('DD.MM.YYYY HH:mm');
}

export function formatDate(value?: string | null): string {
  if (!value) return '—';
  return dayjs(value).format('DD.MM.YYYY');
}

export function formatNumber(value: number): string {
  if (Number.isNaN(value) || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(value);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function fieldErrorsToMap(
  fieldErrors?: Array<{ field: string; message: string }> | Record<string, string>,
): Record<string, string> | undefined {
  if (!fieldErrors) return undefined;
  if (Array.isArray(fieldErrors)) {
    const map: Record<string, string> = {};
    fieldErrors.forEach((e) => {
      map[e.field] = e.message;
    });
    return map;
  }
  return fieldErrors;
}

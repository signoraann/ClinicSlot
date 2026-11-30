import { Tag } from 'antd';
import type { AppointmentStatus, SlotStatus } from '@/types';
import { STATUS_LABELS } from '@/utils/format';

const APPOINTMENT_CLASS: Record<AppointmentStatus, string> = {
  BOOKED: 'cs-status cs-status--neutral',
  CONFIRMED: 'cs-status cs-status--accent',
  CHECKED_IN: 'cs-status cs-status--accent',
  IN_PROGRESS: 'cs-status cs-status--accent',
  COMPLETED: 'cs-status cs-status--success',
  CANCELLED: 'cs-status cs-status--danger',
  NO_SHOW: 'cs-status cs-status--danger',
};

const SLOT_CLASS: Record<SlotStatus, string> = {
  FREE: 'cs-status cs-status--success',
  BOOKED: 'cs-status cs-status--accent',
  BLOCKED: 'cs-status cs-status--neutral',
};

const SLOT_LABEL: Record<SlotStatus, string> = {
  FREE: 'Свободен',
  BOOKED: 'Занят',
  BLOCKED: 'Блок',
};

interface AppointmentProps {
  status: AppointmentStatus;
  label?: string;
}

export function AppointmentStatusTag({ status, label }: AppointmentProps) {
  return (
    <Tag bordered={false} className={APPOINTMENT_CLASS[status] || 'cs-status cs-status--neutral'}>
      <span className="cs-status__dot" aria-hidden />
      {label || STATUS_LABELS[status] || status}
    </Tag>
  );
}

interface SlotProps {
  status: SlotStatus;
}

export function SlotStatusTag({ status }: SlotProps) {
  return (
    <Tag bordered={false} className={SLOT_CLASS[status] || 'cs-status cs-status--neutral'}>
      <span className="cs-status__dot" aria-hidden />
      {SLOT_LABEL[status] || status}
    </Tag>
  );
}

interface BoolProps {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}

export function ActiveStatusTag({
  active,
  activeLabel = 'Активен',
  inactiveLabel = 'Неактивен',
}: BoolProps) {
  return (
    <Tag
      bordered={false}
      className={active ? 'cs-status cs-status--success' : 'cs-status cs-status--neutral'}
    >
      <span className="cs-status__dot" aria-hidden />
      {active ? activeLabel : inactiveLabel}
    </Tag>
  );
}

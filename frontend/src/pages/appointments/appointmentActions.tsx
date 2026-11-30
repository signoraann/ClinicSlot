import { Button, Modal, Select, Space, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { appointmentsApi, referencesApi } from '@/api';
import { ApiError } from '@/api/client';
import type { AppointmentDto, Role } from '@/types';

interface Props {
  appointment: AppointmentDto;
  role: Role;
  onChanged?: () => void;
  dense?: boolean;
}

export function AppointmentActions({ appointment, role, onChanged, dense }: Props) {
  const qc = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reasonId, setReasonId] = useState<number>();

  const reasonsQuery = useQuery({
    queryKey: ['cancellation-reasons'],
    queryFn: () => referencesApi.listCancellationReasons({ activeOnly: true }),
    enabled: cancelOpen,
  });

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['appointments'] });
    void qc.invalidateQueries({ queryKey: ['appointment', appointment.id] });
    onChanged?.();
  };

  const run = useMutation({
    mutationFn: async (action: string) => {
      switch (action) {
        case 'confirm':
          return appointmentsApi.confirmAppointment(appointment.id);
        case 'check-in':
          return appointmentsApi.checkInAppointment(appointment.id);
        case 'no-show':
          return appointmentsApi.markNoShow(appointment.id);
        case 'start':
          return appointmentsApi.startAppointment(appointment.id);
        case 'complete':
          return appointmentsApi.completeAppointment(appointment.id);
        case 'cancel':
          if (!reasonId) throw new ApiError(400, { code: 'VALIDATION', message: 'Выберите причину отмены' });
          return appointmentsApi.cancelAppointment(appointment.id, {
            cancellationReasonId: reasonId,
          });
        default:
          throw new Error('Неизвестное действие');
      }
    },
    onSuccess: () => {
      message.success('Статус обновлён');
      setCancelOpen(false);
      invalidate();
    },
    onError: (err: unknown) => {
      message.error(err instanceof ApiError ? err.message : 'Ошибка действия');
    },
  });

  const status = appointment.status;
  const actions: Array<{ key: string; label: string; danger?: boolean; confirm?: boolean }> = [];

  if (['BOOKED'].includes(status) && (role === 'REGISTRAR' || role === 'ADMIN' || role === 'PATIENT')) {
    actions.push({ key: 'confirm', label: 'Подтвердить' });
  }
  if (['BOOKED', 'CONFIRMED'].includes(status) && (role === 'REGISTRAR' || role === 'ADMIN')) {
    actions.push({ key: 'check-in', label: 'Регистрация' });
  }
  if (['BOOKED', 'CONFIRMED', 'CHECKED_IN'].includes(status)) {
    if (role === 'REGISTRAR' || role === 'ADMIN' || role === 'PATIENT' || role === 'DOCTOR') {
      actions.push({ key: 'cancel', label: 'Отменить', danger: true, confirm: true });
    }
  }
  if (
    ['CONFIRMED', 'CHECKED_IN'].includes(status) &&
    (role === 'REGISTRAR' || role === 'ADMIN' || role === 'DOCTOR')
  ) {
    actions.push({ key: 'no-show', label: 'Неявка', danger: true });
  }
  if (['CHECKED_IN'].includes(status) && (role === 'DOCTOR' || role === 'ADMIN')) {
    actions.push({ key: 'start', label: 'Начать приём' });
  }
  if (['IN_PROGRESS'].includes(status) && (role === 'DOCTOR' || role === 'ADMIN')) {
    actions.push({ key: 'complete', label: 'Завершить' });
  }

  if (!actions.length) return null;

  return (
    <>
      <Space wrap size={dense ? 4 : 'small'}>
        {actions.map((a) => (
          <Button
            key={a.key}
            size={dense ? 'small' : 'middle'}
            danger={a.danger}
            loading={run.isPending}
            onClick={() => {
              if (a.key === 'cancel') {
                setCancelOpen(true);
                return;
              }
              if (a.danger) {
                Modal.confirm({
                  title: 'Подтвердите действие',
                  content: `Выполнить «${a.label}»?`,
                  okText: 'Да',
                  cancelText: 'Нет',
                  onOk: () => run.mutateAsync(a.key),
                });
                return;
              }
              run.mutate(a.key);
            }}
          >
            {a.label}
          </Button>
        ))}
      </Space>

      <Modal
        title="Отмена записи"
        open={cancelOpen}
        onCancel={() => setCancelOpen(false)}
        onOk={() => run.mutate('cancel')}
        okText="Отменить запись"
        okButtonProps={{ danger: true, loading: run.isPending, disabled: !reasonId }}
        cancelText="Закрыть"
      >
        <Select
          placeholder="Причина отмены (обязательно)"
          style={{ width: '100%' }}
          options={(reasonsQuery.data || []).map((r) => ({ value: r.id, label: r.name }))}
          value={reasonId}
          onChange={setReasonId}
        />
      </Modal>
    </>
  );
}

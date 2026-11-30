import { Link, useParams } from 'react-router-dom';
import { Card, Descriptions, Spin } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { appointmentsApi } from '@/api';
import { useAuth } from '@/auth/AuthContext';
import { ErrorAlert } from '@/components/ErrorAlert';
import { PageHeader } from '@/components/PageHeader';
import { AppointmentActions } from './appointmentActions';
import { STATUS_LABELS, formatDateTime } from '@/utils/format';

export function AppointmentDetailPage() {
  const { id } = useParams();
  const appointmentId = Number(id);
  const { user } = useAuth();

  const detailQuery = useQuery({
    queryKey: ['appointment', appointmentId],
    queryFn: () => appointmentsApi.getAppointment(appointmentId),
    enabled: Number.isFinite(appointmentId),
  });

  if (detailQuery.isLoading) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return <ErrorAlert error={detailQuery.error || new Error('Запись не найдена')} />;
  }

  const a = detailQuery.data;

  return (
    <div className="page-shell">
      <PageHeader
        title={`Запись №${a.id}`}
        description={a.statusDisplayName || STATUS_LABELS[a.status]}
        extra={
          <Link
            to={
              user?.role === 'PATIENT' || user?.role === 'DOCTOR'
                ? '/my/appointments'
                : '/appointments'
            }
          >
            К списку
          </Link>
        }
      />

      <Card title="Детали">
        <Descriptions column={{ xs: 1, md: 2 }} size="small">
          <Descriptions.Item label="Пациент">{a.patientName || a.patientId}</Descriptions.Item>
          <Descriptions.Item label="Врач">{a.doctorName || a.doctorId}</Descriptions.Item>
          <Descriptions.Item label="Услуга">{a.serviceName || a.serviceId}</Descriptions.Item>
          <Descriptions.Item label="Начало">{formatDateTime(a.startAt)}</Descriptions.Item>
          <Descriptions.Item label="Окончание">{formatDateTime(a.endAt)}</Descriptions.Item>
          <Descriptions.Item label="Канал">
            {a.createdChannel === 'ONLINE' ? 'Онлайн' : 'Регистратура'}
          </Descriptions.Item>
          <Descriptions.Item label="Регистрация">{formatDateTime(a.checkedInAt)}</Descriptions.Item>
          <Descriptions.Item label="Начало приёма">{formatDateTime(a.startedAt)}</Descriptions.Item>
          <Descriptions.Item label="Завершение">{formatDateTime(a.finishedAt)}</Descriptions.Item>
          <Descriptions.Item label="Причина обращения">{a.reason || '—'}</Descriptions.Item>
          {a.cancellationReasonName && (
            <Descriptions.Item label="Причина отмены">{a.cancellationReasonName}</Descriptions.Item>
          )}
        </Descriptions>
        {user && (
          <div style={{ marginTop: 16 }}>
            <AppointmentActions appointment={a} role={user.role} />
          </div>
        )}
      </Card>
    </div>
  );
}

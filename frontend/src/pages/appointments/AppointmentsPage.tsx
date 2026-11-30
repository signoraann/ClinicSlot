import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, DatePicker, Select, Space, Table } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { appointmentsApi } from '@/api';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { ErrorAlert } from '@/components/ErrorAlert';
import { AppointmentStatusTag } from '@/components/StatusTag';
import { AppointmentActions } from './appointmentActions';
import type { AppointmentStatus } from '@/types';
import { STATUS_LABELS, formatDateTime } from '@/utils/format';

const STATUS_OPTIONS = (Object.keys(STATUS_LABELS) as AppointmentStatus[]).map((k) => ({
  value: k,
  label: STATUS_LABELS[k],
}));

export function AppointmentsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [status, setStatus] = useState<string>();
  const [range, setRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  const query = useQuery({
    queryKey: ['appointments', user?.id, page, size, status, range],
    queryFn: () =>
      appointmentsApi.listAppointments({
        page,
        size,
        status,
        patientId: user?.role === 'PATIENT' ? user.patientId ?? undefined : undefined,
        doctorId: user?.role === 'DOCTOR' ? user.doctorId ?? undefined : undefined,
        from: range?.[0]?.startOf('day').toISOString(),
        to: range?.[1]?.endOf('day').toISOString(),
      }),
    enabled: !!user,
  });

  return (
    <div className="page-shell">
      <PageHeader
        title={
          user?.role === 'DOCTOR'
            ? 'Мои приёмы'
            : user?.role === 'PATIENT'
              ? 'Мои записи'
              : 'Записи на приём'
        }
        description="Список записей с фильтрами и действиями по роли."
        extra={
          (user?.role === 'PATIENT' || user?.role === 'REGISTRAR' || user?.role === 'ADMIN') && (
            <Button type="primary">
              <Link to="/booking" style={{ color: 'inherit' }}>
                Новая запись
              </Link>
            </Button>
          )
        }
      />

      <div className="filters-bar">
        <Space wrap>
          <Select
            allowClear
            placeholder="Статус"
            style={{ width: 180 }}
            options={STATUS_OPTIONS}
            value={status}
            onChange={(v) => {
              setStatus(v);
              setPage(0);
            }}
          />
          <DatePicker.RangePicker
            format="DD.MM.YYYY"
            value={range}
            onChange={(v) => {
              setRange(v as [dayjs.Dayjs, dayjs.Dayjs] | null);
              setPage(0);
            }}
          />
        </Space>
      </div>

      {query.isError && <ErrorAlert error={query.error} onRetry={() => void query.refetch()} />}

      <div className="table-scroll page-card" style={{ padding: 0 }}>
        <Table
          rowKey="id"
          loading={query.isLoading}
          dataSource={query.data?.content || []}
          scroll={{ x: true }}
          pagination={{
            current: page + 1,
            pageSize: size,
            total: query.data?.totalElements || 0,
            showSizeChanger: true,
            onChange: (p, s) => {
              setPage(p - 1);
              setSize(s);
            },
          }}
          columns={[
            {
              title: 'Дата/время',
              dataIndex: 'startAt',
              render: (v: string) => formatDateTime(v),
            },
            { title: 'Пациент', dataIndex: 'patientName' },
            { title: 'Врач', dataIndex: 'doctorName' },
            { title: 'Услуга', dataIndex: 'serviceName' },
            {
              title: 'Статус',
              dataIndex: 'status',
              render: (v: AppointmentStatus, row) => (
                <AppointmentStatusTag status={v} label={row.statusDisplayName || STATUS_LABELS[v]} />
              ),
            },
            {
              title: 'Действия',
              key: 'actions',
              render: (_, row) =>
                user ? (
                  <Space direction="vertical" size={4}>
                    <Link to={`/appointments/${row.id}`}>Открыть</Link>
                    <AppointmentActions appointment={row} role={user.role} dense />
                  </Space>
                ) : null,
            },
          ]}
        />
      </div>
    </div>
  );
}

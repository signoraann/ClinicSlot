import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Select,
  Space,
  Steps,
  Typography,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { appointmentsApi, doctorsApi, patientsApi, referencesApi, scheduleApi } from '@/api';
import { ApiError } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { formatDateTime, fullName } from '@/utils/format';

export function BookingWizardPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [step, setStep] = useState(0);
  const [specialtyId, setSpecialtyId] = useState<number>();
  const [doctorId, setDoctorId] = useState<number>();
  const [serviceId, setServiceId] = useState<number>();
  const [slotId, setSlotId] = useState<number>();
  const [patientId, setPatientId] = useState<number | undefined>(user?.patientId ?? undefined);
  const [reason, setReason] = useState('');
  const [slotRange, setSlotRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('day'),
    dayjs().add(14, 'day'),
  ]);

  const specialtiesQuery = useQuery({
    queryKey: ['specialties', 'booking'],
    queryFn: () => referencesApi.listSpecialties({ activeOnly: true }),
  });

  const doctorsQuery = useQuery({
    queryKey: ['doctors', 'booking', specialtyId],
    queryFn: () => doctorsApi.listDoctorCatalog(specialtyId),
    enabled: !!specialtyId,
  });

  const servicesQuery = useQuery({
    queryKey: ['services', 'booking', specialtyId],
    queryFn: () =>
      referencesApi.listServices({ activeOnly: true, specialtyId }),
    enabled: !!specialtyId,
  });

  const slotsQuery = useQuery({
    queryKey: [
      'free-slots',
      doctorId,
      slotRange[0].format('YYYY-MM-DD'),
      slotRange[1].format('YYYY-MM-DD'),
    ],
    queryFn: async () => {
      const slots = await scheduleApi.listSlots({
        doctorId: doctorId!,
        from: slotRange[0].format('YYYY-MM-DD'),
        to: slotRange[1].format('YYYY-MM-DD'),
      });
      return slots.filter((s) => s.status === 'FREE');
    },
    enabled: !!doctorId && !!serviceId,
  });

  const patientsQuery = useQuery({
    queryKey: ['patients', 'booking-search'],
    queryFn: async () =>
      (await patientsApi.listPatients({ page: 0, size: 50, activeOnly: true })).content,
    enabled: user?.role === 'REGISTRAR' || user?.role === 'ADMIN',
  });

  const selectedDoctor = doctorsQuery.data?.find((d) => d.id === doctorId);
  const selectedService = servicesQuery.data?.find((s) => s.id === serviceId);
  const selectedSlot = slotsQuery.data?.find((s) => s.id === slotId);
  const selectedPatient = patientsQuery.data?.find((p) => p.id === patientId);

  const createMutation = useMutation({
    mutationFn: appointmentsApi.createAppointment,
    onSuccess: () => {
      message.success('Запись создана');
      void qc.invalidateQueries({ queryKey: ['appointments'] });
      setStep(0);
      setSpecialtyId(undefined);
      setDoctorId(undefined);
      setServiceId(undefined);
      setSlotId(undefined);
      setReason('');
      if (user?.role === 'PATIENT') setPatientId(user.patientId ?? undefined);
    },
    onError: (err: unknown) => {
      message.error(err instanceof ApiError ? err.message : 'Не удалось создать запись');
    },
  });

  const canNext = useMemo(() => {
    if (step === 0) return !!specialtyId;
    if (step === 1) return !!doctorId;
    if (step === 2) return !!serviceId;
    if (step === 3) return !!slotId;
    if (step === 4) {
      if (user?.role === 'PATIENT') return !!slotId && !!serviceId;
      return !!patientId && !!slotId && !!serviceId;
    }
    return false;
  }, [step, specialtyId, doctorId, serviceId, slotId, patientId, user?.role]);

  return (
    <div className="page-shell">
      <PageHeader
        title="Запись на приём"
        description="Мастер: специальность → врач → услуга → свободный слот → подтверждение."
      />
      <Card>
        <Steps
          current={step}
          items={[
            { title: 'Специальность' },
            { title: 'Врач' },
            { title: 'Услуга' },
            { title: 'Слот' },
            { title: 'Подтверждение' },
          ]}
          style={{ marginBottom: 24 }}
          responsive
        />

        {step === 0 && (
          <Form layout="vertical">
            <Form.Item label="Специальность" required>
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Выберите специальность"
                value={specialtyId}
                options={(specialtiesQuery.data || []).map((s) => ({ value: s.id, label: s.name }))}
                onChange={(v) => {
                  setSpecialtyId(v);
                  setDoctorId(undefined);
                  setServiceId(undefined);
                  setSlotId(undefined);
                }}
              />
            </Form.Item>
          </Form>
        )}

        {step === 1 && (
          <Form layout="vertical">
            <Form.Item label="Врач" required>
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Выберите врача"
                value={doctorId}
                options={(doctorsQuery.data || []).map((d) => ({
                  value: d.id,
                  label: `${fullName(d)}${d.cabinetNumber ? ` · каб. ${d.cabinetNumber}` : ''}`,
                }))}
                onChange={(v) => {
                  setDoctorId(v);
                  setSlotId(undefined);
                }}
              />
            </Form.Item>
          </Form>
        )}

        {step === 2 && (
          <Form layout="vertical">
            <Form.Item label="Услуга" required>
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Выберите услугу"
                value={serviceId}
                options={(servicesQuery.data || []).map((s) => ({
                  value: s.id,
                  label: `${s.name} (${s.durationMinutes} мин)`,
                }))}
                onChange={(v) => {
                  setServiceId(v);
                  setSlotId(undefined);
                }}
              />
            </Form.Item>
          </Form>
        )}

        {step === 3 && (
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <DatePicker.RangePicker
              value={slotRange}
              format="DD.MM.YYYY"
              onChange={(v) => {
                if (v?.[0] && v[1]) setSlotRange([v[0], v[1]]);
              }}
            />
            <Select
              showSearch
              optionFilterProp="label"
              placeholder={slotsQuery.isLoading ? 'Загрузка слотов...' : 'Свободное время'}
              value={slotId}
              style={{ width: '100%' }}
              options={(slotsQuery.data || []).map((s) => ({
                value: s.id,
                label: formatDateTime(s.startAt),
              }))}
              onChange={setSlotId}
              notFoundContent={
                slotsQuery.isFetching ? 'Загрузка...' : 'Нет свободных слотов в периоде'
              }
            />
          </Space>
        )}

        {step === 4 && (
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            {(user?.role === 'REGISTRAR' || user?.role === 'ADMIN') && (
              <Form.Item label="Пациент" required style={{ marginBottom: 0 }}>
                <Select
                  showSearch
                  optionFilterProp="label"
                  placeholder="Выберите пациента"
                  value={patientId}
                  options={(patientsQuery.data || []).map((p) => ({
                    value: p.id,
                    label: `${fullName(p)}${p.phone ? ` · ${p.phone}` : ''}`,
                  }))}
                  onChange={setPatientId}
                />
              </Form.Item>
            )}
            <Card size="small" type="inner" title="Проверьте данные">
              <Typography.Paragraph style={{ marginBottom: 4 }}>
                Специальность:{' '}
                <strong>
                  {(specialtiesQuery.data || []).find((s) => s.id === specialtyId)?.name || '—'}
                </strong>
              </Typography.Paragraph>
              <Typography.Paragraph style={{ marginBottom: 4 }}>
                Врач: <strong>{selectedDoctor ? fullName(selectedDoctor) : '—'}</strong>
              </Typography.Paragraph>
              <Typography.Paragraph style={{ marginBottom: 4 }}>
                Услуга:{' '}
                <strong>
                  {selectedService
                    ? `${selectedService.name} (${selectedService.durationMinutes} мин)`
                    : '—'}
                </strong>
              </Typography.Paragraph>
              <Typography.Paragraph style={{ marginBottom: 4 }}>
                Время: <strong>{selectedSlot ? formatDateTime(selectedSlot.startAt) : '—'}</strong>
              </Typography.Paragraph>
              {(user?.role === 'REGISTRAR' || user?.role === 'ADMIN') && (
                <Typography.Paragraph style={{ marginBottom: 0 }}>
                  Пациент: <strong>{selectedPatient ? fullName(selectedPatient) : '—'}</strong>
                </Typography.Paragraph>
              )}
            </Card>
            <Form.Item label="Причина обращения (необязательно)" style={{ marginBottom: 0 }}>
              <Input.TextArea
                rows={3}
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Кратко опишите причину визита"
              />
            </Form.Item>
          </Space>
        )}

        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
          <Button disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Назад
          </Button>
          {step < 4 ? (
            <Button type="primary" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
              Далее
            </Button>
          ) : (
            <Button
              type="primary"
              loading={createMutation.isPending}
              disabled={!canNext}
              onClick={() => {
                if (!serviceId || !slotId) return;
                createMutation.mutate({
                  serviceId,
                  slotId,
                  patientId:
                    user?.role === 'PATIENT' ? user.patientId ?? undefined : patientId,
                  reason: reason || undefined,
                });
              }}
            >
              Подтвердить запись
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

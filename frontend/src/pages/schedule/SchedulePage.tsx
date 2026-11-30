import { useMemo, useState } from 'react';
import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  TimePicker,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { doctorsApi, scheduleApi } from '@/api';
import { ApiError } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { ErrorAlert } from '@/components/ErrorAlert';
import { SlotStatusTag } from '@/components/StatusTag';
import { WEEKDAY_LABELS, formatDateTime, fullName } from '@/utils/format';

export function SchedulePage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const isDoctor = user?.role === 'DOCTOR';
  const canManage = user?.role === 'ADMIN' || user?.role === 'REGISTRAR';
  const [doctorId, setDoctorId] = useState<number | undefined>(user?.doctorId ?? undefined);
  const [range, setRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('week'),
    dayjs().startOf('week').add(13, 'day'),
  ]);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [exceptionOpen, setExceptionOpen] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [ruleForm] = Form.useForm();
  const [exceptionForm] = Form.useForm();
  const [generateForm] = Form.useForm();

  const doctorsQuery = useQuery({
    queryKey: ['doctors', 'schedule'],
    queryFn: () => doctorsApi.listDoctors({ activeOnly: true }),
    enabled: !isDoctor,
  });

  const effectiveDoctorId = isDoctor ? user?.doctorId ?? undefined : doctorId;

  const rulesQuery = useQuery({
    queryKey: ['schedule-rules', effectiveDoctorId],
    queryFn: () => scheduleApi.listScheduleRules(effectiveDoctorId!),
    enabled: !!effectiveDoctorId && canManage,
  });

  const exceptionsQuery = useQuery({
    queryKey: ['schedule-exceptions', effectiveDoctorId],
    queryFn: () => scheduleApi.listScheduleExceptions(effectiveDoctorId!),
    enabled: !!effectiveDoctorId && canManage,
  });

  const slotsQuery = useQuery({
    queryKey: [
      'slots',
      effectiveDoctorId,
      range[0].format('YYYY-MM-DD'),
      range[1].format('YYYY-MM-DD'),
    ],
    queryFn: () =>
      scheduleApi.listSlots({
        doctorId: effectiveDoctorId!,
        from: range[0].format('YYYY-MM-DD'),
        to: range[1].format('YYYY-MM-DD'),
      }),
    enabled: !!effectiveDoctorId,
  });

  const createRule = useMutation({
    mutationFn: scheduleApi.createScheduleRule,
    onSuccess: () => {
      message.success('Правило добавлено');
      setRuleOpen(false);
      ruleForm.resetFields();
      void qc.invalidateQueries({ queryKey: ['schedule-rules'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения правила'),
  });

  const createException = useMutation({
    mutationFn: scheduleApi.createScheduleException,
    onSuccess: () => {
      message.success('Исключение добавлено');
      setExceptionOpen(false);
      exceptionForm.resetFields();
      void qc.invalidateQueries({ queryKey: ['schedule-exceptions'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения исключения'),
  });

  const generate = useMutation({
    mutationFn: scheduleApi.generateSlots,
    onSuccess: (res) => {
      message.success(`Создано слотов: ${res.created}`);
      setGenerateOpen(false);
      void qc.invalidateQueries({ queryKey: ['slots'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка генерации слотов'),
  });

  const doctorOptions = useMemo(
    () =>
      (doctorsQuery.data || []).map((d) => ({
        value: d.id,
        label: `${fullName(d)} · ${d.specialtyName || ''}`,
      })),
    [doctorsQuery.data],
  );

  return (
    <div className="page-shell">
      <PageHeader
        title={isDoctor ? 'Моё расписание' : 'Расписание врачей'}
        description="Правила работы, исключения и слоты."
        extra={
          canManage && (
            <Space wrap className="no-print">
              <Button disabled={!effectiveDoctorId} onClick={() => setRuleOpen(true)}>
                Правило
              </Button>
              <Button disabled={!effectiveDoctorId} onClick={() => setExceptionOpen(true)}>
                Исключение
              </Button>
              <Button
                type="primary"
                disabled={!effectiveDoctorId}
                onClick={() => setGenerateOpen(true)}
              >
                Сгенерировать слоты
              </Button>
            </Space>
          )
        }
      />

      <div className="page-card">
        <Space wrap>
          {!isDoctor && (
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Врач"
              style={{ minWidth: 280 }}
              options={doctorOptions}
              value={doctorId}
              onChange={setDoctorId}
            />
          )}
          <DatePicker.RangePicker
            value={range}
            format="DD.MM.YYYY"
            onChange={(v) => {
              if (v?.[0] && v[1]) setRange([v[0], v[1]]);
            }}
          />
        </Space>
      </div>

      {slotsQuery.isError && <ErrorAlert error={slotsQuery.error} />}

      {canManage && (
        <div className="page-card">
          <h3 style={{ marginTop: 0 }}>Правила недели</h3>
          <Table
            size="small"
            rowKey="id"
            loading={rulesQuery.isLoading}
            pagination={false}
            dataSource={rulesQuery.data || []}
            columns={[
              {
                title: 'День',
                dataIndex: 'weekday',
                render: (v: number) => WEEKDAY_LABELS[v] || v,
              },
              { title: 'С', dataIndex: 'startTime' },
              { title: 'По', dataIndex: 'endTime' },
              { title: 'Шаг, мин', dataIndex: 'slotMinutes' },
              { title: 'Действует с', dataIndex: 'validFrom' },
              { title: 'До', dataIndex: 'validTo', render: (v) => v || '—' },
            ]}
          />
        </div>
      )}

      {canManage && (
        <div className="page-card">
          <h3 style={{ marginTop: 0 }}>Исключения</h3>
          <Table
            size="small"
            rowKey="id"
            loading={exceptionsQuery.isLoading}
            pagination={false}
            dataSource={exceptionsQuery.data || []}
            columns={[
              { title: 'Дата', dataIndex: 'date' },
              {
                title: 'Тип',
                dataIndex: 'type',
                render: (v: string) => (v === 'DAY_OFF' ? 'Выходной' : 'Особые часы'),
              },
              { title: 'С', dataIndex: 'startTime', render: (v) => v || '—' },
              { title: 'По', dataIndex: 'endTime', render: (v) => v || '—' },
              { title: 'Причина', dataIndex: 'reason', render: (v) => v || '—' },
            ]}
          />
        </div>
      )}

      <div className="table-scroll page-card" style={{ padding: 0 }}>
        <Table
          rowKey="id"
          loading={slotsQuery.isLoading}
          dataSource={slotsQuery.data || []}
          scroll={{ x: true }}
          pagination={{ pageSize: 20, showSizeChanger: true }}
          columns={[
            {
              title: 'Начало',
              dataIndex: 'startAt',
              render: (v: string) => formatDateTime(v),
            },
            {
              title: 'Окончание',
              dataIndex: 'endAt',
              render: (v: string) => formatDateTime(v),
            },
            {
              title: 'Статус',
              dataIndex: 'status',
              render: (v: 'FREE' | 'BOOKED' | 'BLOCKED') => <SlotStatusTag status={v} />,
            },
          ]}
        />
      </div>

      <Modal
        title="Правило расписания"
        open={ruleOpen}
        onCancel={() => setRuleOpen(false)}
        onOk={() => ruleForm.submit()}
        confirmLoading={createRule.isPending}
        destroyOnClose
      >
        <Form
          form={ruleForm}
          layout="vertical"
          initialValues={{ slotMinutes: 30, weekday: 1 }}
          onFinish={(values) => {
            if (!effectiveDoctorId) return;
            createRule.mutate({
              doctorId: effectiveDoctorId,
              weekday: values.weekday,
              startTime: values.startTime.format('HH:mm:ss'),
              endTime: values.endTime.format('HH:mm:ss'),
              slotMinutes: values.slotMinutes,
              validFrom: values.validFrom.format('YYYY-MM-DD'),
              validTo: values.validTo ? values.validTo.format('YYYY-MM-DD') : null,
            });
          }}
        >
          <Form.Item name="weekday" label="День недели" rules={[{ required: true }]}>
            <Select
              options={Object.entries(WEEKDAY_LABELS).map(([value, label]) => ({
                value: Number(value),
                label,
              }))}
            />
          </Form.Item>
          <Form.Item name="startTime" label="Начало" rules={[{ required: true }]}>
            <TimePicker format="HH:mm" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="endTime" label="Окончание" rules={[{ required: true }]}>
            <TimePicker format="HH:mm" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="slotMinutes" label="Длительность слота, мин" rules={[{ required: true }]}>
            <InputNumber min={5} max={180} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="validFrom" label="Действует с" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD.MM.YYYY" />
          </Form.Item>
          <Form.Item name="validTo" label="Действует до">
            <DatePicker style={{ width: '100%' }} format="DD.MM.YYYY" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Исключение"
        open={exceptionOpen}
        onCancel={() => setExceptionOpen(false)}
        onOk={() => exceptionForm.submit()}
        confirmLoading={createException.isPending}
        destroyOnClose
      >
        <Form
          form={exceptionForm}
          layout="vertical"
          initialValues={{ type: 'DAY_OFF' }}
          onFinish={(values) => {
            if (!effectiveDoctorId) return;
            createException.mutate({
              doctorId: effectiveDoctorId,
              date: values.date.format('YYYY-MM-DD'),
              type: values.type,
              startTime: values.startTime ? values.startTime.format('HH:mm:ss') : null,
              endTime: values.endTime ? values.endTime.format('HH:mm:ss') : null,
              reason: values.reason,
            });
          }}
        >
          <Form.Item name="date" label="Дата" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD.MM.YYYY" />
          </Form.Item>
          <Form.Item name="type" label="Тип" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'DAY_OFF', label: 'Выходной' },
                { value: 'CUSTOM_HOURS', label: 'Особые часы' },
              ]}
            />
          </Form.Item>
          <Form.Item name="startTime" label="Начало">
            <TimePicker format="HH:mm" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="endTime" label="Окончание">
            <TimePicker format="HH:mm" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="Причина">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Генерация слотов"
        open={generateOpen}
        onCancel={() => setGenerateOpen(false)}
        onOk={() => generateForm.submit()}
        confirmLoading={generate.isPending}
        destroyOnClose
      >
        <Form
          form={generateForm}
          layout="vertical"
          onFinish={(values) => {
            if (!effectiveDoctorId) return;
            generate.mutate({
              doctorId: effectiveDoctorId,
              from: values.range[0].format('YYYY-MM-DD'),
              to: values.range[1].format('YYYY-MM-DD'),
            });
          }}
        >
          <Form.Item name="range" label="Период" rules={[{ required: true }]}>
            <DatePicker.RangePicker style={{ width: '100%' }} format="DD.MM.YYYY" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

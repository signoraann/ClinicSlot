import { useState } from 'react';
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Tabs,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { referencesApi } from '@/api';
import { ApiError } from '@/api/client';
import { PageHeader } from '@/components/PageHeader';
import { ActiveStatusTag } from '@/components/StatusTag';

export function ReferencesPage() {
  return (
    <div className="page-shell">
      <PageHeader
        title="Справочники"
        description="Специальности, кабинеты, услуги и причины отмены. Деактивация вместо удаления."
      />
      <div className="page-card">
        <Tabs
          items={[
            { key: 'specialties', label: 'Специальности', children: <SpecialtiesTab /> },
            { key: 'cabinets', label: 'Кабинеты', children: <CabinetsTab /> },
            { key: 'services', label: 'Услуги', children: <ServicesTab /> },
            { key: 'reasons', label: 'Причины отмены', children: <CancellationReasonsTab /> },
          ]}
        />
      </div>
    </div>
  );
}

function SpecialtiesTab() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null);
  const [form] = Form.useForm();

  const query = useQuery({
    queryKey: ['specialties', 'admin'],
    queryFn: () => referencesApi.listSpecialties({ activeOnly: false }),
  });

  const save = useMutation({
    mutationFn: async (values: { name: string }) => {
      if (editing) return referencesApi.updateSpecialty(editing.id, values);
      return referencesApi.createSpecialty(values);
    },
    onSuccess: () => {
      message.success('Сохранено');
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ['specialties'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения'),
  });

  const deactivate = useMutation({
    mutationFn: referencesApi.deactivateSpecialty,
    onSuccess: () => {
      message.success('Деактивировано');
      void qc.invalidateQueries({ queryKey: ['specialties'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка деактивации'),
  });

  return (
    <>
      <Button
        type="primary"
        style={{ marginBottom: 12 }}
        onClick={() => {
          setEditing(null);
          form.resetFields();
          setOpen(true);
        }}
      >
        Добавить
      </Button>
      <Table
        rowKey="id"
        loading={query.isLoading}
        dataSource={query.data || []}
        pagination={{ pageSize: 10 }}
        columns={[
          { title: 'Название', dataIndex: 'name' },
          {
            title: 'Активна',
            dataIndex: 'active',
            render: (v: boolean) => (
              <ActiveStatusTag active={v} activeLabel="Да" inactiveLabel="Нет" />
            ),
          },
          {
            title: 'Действия',
            render: (_, row) => (
              <Space>
                <Button
                  type="link"
                  onClick={() => {
                    setEditing(row);
                    form.setFieldsValue(row);
                    setOpen(true);
                  }}
                >
                  Изменить
                </Button>
                {row.active && (
                  <Button type="link" danger onClick={() => deactivate.mutate(row.id)}>
                    Деактивировать
                  </Button>
                )}
              </Space>
            ),
          },
        ]}
      />
      <Modal
        title={editing ? 'Специальность' : 'Новая специальность'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item name="name" label="Название" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

function CabinetsTab() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{ id: number; number: string; floor?: number | null } | null>(
    null,
  );
  const [form] = Form.useForm();

  const query = useQuery({
    queryKey: ['cabinets', 'admin'],
    queryFn: () => referencesApi.listCabinets({ activeOnly: false }),
  });

  const save = useMutation({
    mutationFn: async (values: { number: string; floor?: number | null }) => {
      if (editing) return referencesApi.updateCabinet(editing.id, values);
      return referencesApi.createCabinet(values);
    },
    onSuccess: () => {
      message.success('Сохранено');
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ['cabinets'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения'),
  });

  const deactivate = useMutation({
    mutationFn: referencesApi.deactivateCabinet,
    onSuccess: () => {
      message.success('Деактивировано');
      void qc.invalidateQueries({ queryKey: ['cabinets'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка деактивации'),
  });

  return (
    <>
      <Button
        type="primary"
        style={{ marginBottom: 12 }}
        onClick={() => {
          setEditing(null);
          form.resetFields();
          setOpen(true);
        }}
      >
        Добавить
      </Button>
      <Table
        rowKey="id"
        loading={query.isLoading}
        dataSource={query.data || []}
        pagination={{ pageSize: 10 }}
        columns={[
          { title: 'Номер', dataIndex: 'number' },
          { title: 'Этаж', dataIndex: 'floor', render: (v) => v ?? '—' },
          {
            title: 'Активен',
            dataIndex: 'active',
            render: (v: boolean) => (
              <ActiveStatusTag active={v} activeLabel="Да" inactiveLabel="Нет" />
            ),
          },
          {
            title: 'Действия',
            render: (_, row) => (
              <Space>
                <Button
                  type="link"
                  onClick={() => {
                    setEditing(row);
                    form.setFieldsValue(row);
                    setOpen(true);
                  }}
                >
                  Изменить
                </Button>
                {row.active && (
                  <Button type="link" danger onClick={() => deactivate.mutate(row.id)}>
                    Деактивировать
                  </Button>
                )}
              </Space>
            ),
          },
        ]}
      />
      <Modal
        title={editing ? 'Кабинет' : 'Новый кабинет'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item name="number" label="Номер" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="floor" label="Этаж">
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

function ServicesTab() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{
    id: number;
    name: string;
    specialtyId: number;
    durationMinutes: number;
  } | null>(null);
  const [form] = Form.useForm();

  const specialtiesQuery = useQuery({
    queryKey: ['specialties', 'active'],
    queryFn: () => referencesApi.listSpecialties({ activeOnly: true }),
  });

  const query = useQuery({
    queryKey: ['services', 'admin'],
    queryFn: () => referencesApi.listServices({ activeOnly: false }),
  });

  const save = useMutation({
    mutationFn: async (values: {
      name: string;
      specialtyId: number;
      durationMinutes: number;
    }) => {
      if (editing) return referencesApi.updateService(editing.id, values);
      return referencesApi.createService(values);
    },
    onSuccess: () => {
      message.success('Сохранено');
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения'),
  });

  const deactivate = useMutation({
    mutationFn: referencesApi.deactivateService,
    onSuccess: () => {
      message.success('Деактивировано');
      void qc.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка деактивации'),
  });

  return (
    <>
      <Button
        type="primary"
        style={{ marginBottom: 12 }}
        onClick={() => {
          setEditing(null);
          form.setFieldsValue({ durationMinutes: 30 });
          setOpen(true);
        }}
      >
        Добавить
      </Button>
      <Table
        rowKey="id"
        loading={query.isLoading}
        dataSource={query.data || []}
        pagination={{ pageSize: 10 }}
        scroll={{ x: true }}
        columns={[
          { title: 'Название', dataIndex: 'name' },
          { title: 'Специальность', dataIndex: 'specialtyName' },
          { title: 'Длительность, мин', dataIndex: 'durationMinutes' },
          {
            title: 'Активна',
            dataIndex: 'active',
            render: (v: boolean) => (
              <ActiveStatusTag active={v} activeLabel="Да" inactiveLabel="Нет" />
            ),
          },
          {
            title: 'Действия',
            render: (_, row) => (
              <Space>
                <Button
                  type="link"
                  onClick={() => {
                    setEditing(row);
                    form.setFieldsValue(row);
                    setOpen(true);
                  }}
                >
                  Изменить
                </Button>
                {row.active && (
                  <Button type="link" danger onClick={() => deactivate.mutate(row.id)}>
                    Деактивировать
                  </Button>
                )}
              </Space>
            ),
          },
        ]}
      />
      <Modal
        title={editing ? 'Услуга' : 'Новая услуга'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item name="name" label="Название" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="specialtyId" label="Специальность" rules={[{ required: true }]}>
            <Select
              options={(specialtiesQuery.data || []).map((s) => ({ value: s.id, label: s.name }))}
            />
          </Form.Item>
          <Form.Item name="durationMinutes" label="Длительность, мин" rules={[{ required: true }]}>
            <InputNumber min={5} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

function CancellationReasonsTab() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{
    id: number;
    name: string;
    initiator: string;
  } | null>(null);
  const [form] = Form.useForm();

  const query = useQuery({
    queryKey: ['cancellation-reasons', 'admin'],
    queryFn: () => referencesApi.listCancellationReasons({ activeOnly: false }),
  });

  const save = useMutation({
    mutationFn: async (values: { name: string; initiator: string }) => {
      if (editing) return referencesApi.updateCancellationReason(editing.id, values);
      return referencesApi.createCancellationReason(values);
    },
    onSuccess: () => {
      message.success('Сохранено');
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ['cancellation-reasons'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения'),
  });

  const deactivate = useMutation({
    mutationFn: referencesApi.deactivateCancellationReason,
    onSuccess: () => {
      message.success('Деактивировано');
      void qc.invalidateQueries({ queryKey: ['cancellation-reasons'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка деактивации'),
  });

  return (
    <>
      <Button
        type="primary"
        style={{ marginBottom: 12 }}
        onClick={() => {
          setEditing(null);
          form.setFieldsValue({ initiator: 'PATIENT' });
          setOpen(true);
        }}
      >
        Добавить
      </Button>
      <Table
        rowKey="id"
        loading={query.isLoading}
        dataSource={query.data || []}
        pagination={{ pageSize: 10 }}
        columns={[
          { title: 'Название', dataIndex: 'name' },
          {
            title: 'Инициатор',
            dataIndex: 'initiator',
            render: (v: string) => (v === 'PATIENT' ? 'Пациент' : 'Клиника'),
          },
          {
            title: 'Активна',
            dataIndex: 'active',
            render: (v: boolean) => (
              <ActiveStatusTag active={v} activeLabel="Да" inactiveLabel="Нет" />
            ),
          },
          {
            title: 'Действия',
            render: (_, row) => (
              <Space>
                <Button
                  type="link"
                  onClick={() => {
                    setEditing(row);
                    form.setFieldsValue(row);
                    setOpen(true);
                  }}
                >
                  Изменить
                </Button>
                {row.active && (
                  <Button type="link" danger onClick={() => deactivate.mutate(row.id)}>
                    Деактивировать
                  </Button>
                )}
              </Space>
            ),
          },
        ]}
      />
      <Modal
        title={editing ? 'Причина отмены' : 'Новая причина'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item name="name" label="Название" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="initiator" label="Инициатор" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'PATIENT', label: 'Пациент' },
                { value: 'CLINIC', label: 'Клиника' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

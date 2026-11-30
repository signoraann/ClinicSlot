import { useMemo, useState } from 'react';
import { Button, Form, Input, Modal, Select, Space, Switch, Table, message } from 'antd';
import { ActiveStatusTag } from '@/components/StatusTag';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doctorsApi, referencesApi } from '@/api';
import { ApiError } from '@/api/client';
import { PageHeader } from '@/components/PageHeader';
import { ErrorAlert } from '@/components/ErrorAlert';
import type { DoctorDto } from '@/types';
import { fullName } from '@/utils/format';

export function DoctorsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [specialtyId, setSpecialtyId] = useState<number>();
  const [activeOnly, setActiveOnly] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DoctorDto | null>(null);
  const [form] = Form.useForm();

  const specialtiesQuery = useQuery({
    queryKey: ['specialties', 'all'],
    queryFn: () => referencesApi.listSpecialties({ activeOnly: false }),
  });

  const cabinetsQuery = useQuery({
    queryKey: ['cabinets', 'active'],
    queryFn: () => referencesApi.listCabinets({ activeOnly: true }),
  });

  const query = useQuery({
    queryKey: ['doctors', specialtyId, activeOnly],
    queryFn: () => doctorsApi.listDoctors({ specialtyId, activeOnly }),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return query.data || [];
    return (query.data || []).filter((d) => fullName(d).toLowerCase().includes(q));
  }, [query.data, search]);

  const saveMutation = useMutation({
    mutationFn: async (values: {
      lastName: string;
      firstName: string;
      middleName?: string;
      specialtyId: number;
      cabinetId?: number;
      active?: boolean;
    }) => {
      if (editing) return doctorsApi.updateDoctor(editing.id, values);
      return doctorsApi.createDoctor(values);
    },
    onSuccess: () => {
      message.success(editing ? 'Врач обновлён' : 'Врач создан');
      setOpen(false);
      setEditing(null);
      form.resetFields();
      void qc.invalidateQueries({ queryKey: ['doctors'] });
    },
    onError: (err: unknown) => {
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения');
    },
  });

  return (
    <div className="page-shell">
      <PageHeader
        title="Врачи"
        description="Список врачей, специальности и кабинеты."
        extra={
          <Button
            type="primary"
            onClick={() => {
              setEditing(null);
              form.setFieldsValue({ active: true });
              setOpen(true);
            }}
          >
            Добавить
          </Button>
        }
      />

      <div className="page-card">
        <Space wrap>
          <Input.Search
            allowClear
            placeholder="ФИО"
            style={{ width: 240 }}
            onSearch={setSearch}
            onChange={(e) => {
              if (!e.target.value) setSearch('');
            }}
          />
          <Select
            allowClear
            placeholder="Специальность"
            style={{ width: 220 }}
            options={(specialtiesQuery.data || []).map((s) => ({ value: s.id, label: s.name }))}
            value={specialtyId}
            onChange={setSpecialtyId}
          />
          <Button type={activeOnly ? 'primary' : 'default'} onClick={() => setActiveOnly((v) => !v)}>
            {activeOnly ? 'Только активные' : 'Все'}
          </Button>
        </Space>
      </div>

      {query.isError && <ErrorAlert error={query.error} onRetry={() => void query.refetch()} />}

      <div className="table-scroll page-card" style={{ padding: 0 }}>
        <Table
          rowKey="id"
          loading={query.isLoading}
          dataSource={filtered}
          scroll={{ x: true }}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          columns={[
            { title: 'ФИО', render: (_, row) => fullName(row) },
            { title: 'Специальность', dataIndex: 'specialtyName' },
            { title: 'Кабинет', dataIndex: 'cabinetNumber', render: (v) => v || '—' },
            {
              title: 'Статус',
              dataIndex: 'active',
              render: (v: boolean) => (
                <ActiveStatusTag active={v} />
              ),
            },
            {
              title: 'Действия',
              render: (_, row) => (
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
              ),
            },
          ]}
        />
      </div>

      <Modal
        title={editing ? 'Редактирование врача' : 'Новый врач'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saveMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={(v) => saveMutation.mutate(v)}>
          <Form.Item name="lastName" label="Фамилия" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="firstName" label="Имя" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="middleName" label="Отчество">
            <Input />
          </Form.Item>
          <Form.Item name="specialtyId" label="Специальность" rules={[{ required: true }]}>
            <Select
              options={(specialtiesQuery.data || []).map((s) => ({ value: s.id, label: s.name }))}
            />
          </Form.Item>
          <Form.Item name="cabinetId" label="Кабинет">
            <Select
              allowClear
              options={(cabinetsQuery.data || []).map((c) => ({
                value: c.id,
                label: `Каб. ${c.number}${c.floor != null ? ` (эт. ${c.floor})` : ''}`,
              }))}
            />
          </Form.Item>
          <Form.Item name="active" label="Активен" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

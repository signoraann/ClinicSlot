import { useState } from 'react';
import { Button, DatePicker, Form, Input, Modal, Space, Table, message } from 'antd';
import { ActiveStatusTag } from '@/components/StatusTag';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { patientsApi } from '@/api';
import { ApiError } from '@/api/client';
import { PageHeader } from '@/components/PageHeader';
import { ErrorAlert } from '@/components/ErrorAlert';
import type { PatientDto } from '@/types';
import { formatDate, fullName } from '@/utils/format';

export function PatientsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [search, setSearch] = useState('');
  const [activeOnly, setActiveOnly] = useState(true);
  const [editing, setEditing] = useState<PatientDto | null>(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const query = useQuery({
    queryKey: ['patients', page, size, search, activeOnly],
    queryFn: () =>
      patientsApi.listPatients({
        page,
        size,
        q: search || undefined,
        activeOnly,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: async (values: {
      lastName: string;
      firstName: string;
      middleName?: string;
      birthDate?: dayjs.Dayjs;
      phone?: string;
    }) => {
      const payload = {
        lastName: values.lastName,
        firstName: values.firstName,
        middleName: values.middleName,
        phone: values.phone,
        birthDate: values.birthDate ? values.birthDate.format('YYYY-MM-DD') : null,
      };
      if (editing) return patientsApi.updatePatient(editing.id, payload);
      return patientsApi.createPatient(payload);
    },
    onSuccess: () => {
      message.success(editing ? 'Пациент обновлён' : 'Пациент создан');
      setOpen(false);
      setEditing(null);
      form.resetFields();
      void qc.invalidateQueries({ queryKey: ['patients'] });
    },
    onError: (err: unknown) => {
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения');
    },
  });

  return (
    <div className="page-shell">
      <PageHeader
        title="Пациенты"
        description="Справочник пациентов клиники."
        extra={
          <Button
            type="primary"
            onClick={() => {
              setEditing(null);
              form.resetFields();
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
            placeholder="ФИО или телефон"
            style={{ width: 260 }}
            onSearch={(v) => {
              setSearch(v);
              setPage(0);
            }}
          />
          <Button
            type={activeOnly ? 'primary' : 'default'}
            onClick={() => {
              setActiveOnly((v) => !v);
              setPage(0);
            }}
          >
            {activeOnly ? 'Только активные' : 'Все'}
          </Button>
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
            { title: 'ФИО', render: (_, row) => fullName(row) },
            {
              title: 'Дата рождения',
              dataIndex: 'birthDate',
              render: (v: string | null) => formatDate(v),
            },
            { title: 'Телефон', dataIndex: 'phone', render: (v) => v || '—' },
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
                    form.setFieldsValue({
                      ...row,
                      birthDate: row.birthDate ? dayjs(row.birthDate) : undefined,
                    });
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
        title={editing ? 'Редактирование пациента' : 'Новый пациент'}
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
          <Form.Item name="birthDate" label="Дата рождения">
            <DatePicker style={{ width: '100%' }} format="DD.MM.YYYY" />
          </Form.Item>
          <Form.Item name="phone" label="Телефон">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

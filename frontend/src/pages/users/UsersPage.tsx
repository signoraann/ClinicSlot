import { useMemo, useState } from 'react';
import { Button, Form, Input, Modal, Select, Space, Switch, Table, message } from 'antd';
import { ActiveStatusTag } from '@/components/StatusTag';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doctorsApi, patientsApi, usersApi } from '@/api';
import { ApiError } from '@/api/client';
import { PageHeader } from '@/components/PageHeader';
import { ErrorAlert } from '@/components/ErrorAlert';
import type { Role, UserDto } from '@/types';
import { ROLE_LABELS, fullName } from '@/utils/format';

export function UsersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<string>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<UserDto | null>(null);
  const [form] = Form.useForm();
  const selectedRole = Form.useWatch('role', form) as Role | undefined;

  const query = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.listUsers(),
  });

  const filtered = useMemo(() => {
    let list = query.data || [];
    if (role) list = list.filter((u) => u.role === role);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter((u) => u.username.toLowerCase().includes(q));
    return list;
  }, [query.data, role, search]);

  const doctorsQuery = useQuery({
    queryKey: ['doctors', 'link'],
    queryFn: () => doctorsApi.listDoctors({ activeOnly: true }),
    enabled: open && selectedRole === 'DOCTOR',
  });

  const patientsQuery = useQuery({
    queryKey: ['patients', 'link'],
    queryFn: async () =>
      (await patientsApi.listPatients({ page: 0, size: 200, activeOnly: true })).content,
    enabled: open && selectedRole === 'PATIENT',
  });

  const save = useMutation({
    mutationFn: async (values: {
      username: string;
      temporaryPassword?: string;
      role: Role;
      enabled?: boolean;
      doctorId?: number;
      patientId?: number;
    }) => {
      if (editing) {
        return usersApi.updateUser(editing.id, {
          role: values.role,
          enabled: values.enabled,
          doctorId: values.doctorId ?? null,
          patientId: values.patientId ?? null,
        });
      }
      return usersApi.createUser({
        username: values.username,
        temporaryPassword: values.temporaryPassword!,
        role: values.role,
        doctorId: values.doctorId,
        patientId: values.patientId,
      });
    },
    onSuccess: () => {
      message.success(editing ? 'Пользователь обновлён' : 'Пользователь создан');
      setOpen(false);
      setEditing(null);
      form.resetFields();
      void qc.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Ошибка сохранения'),
  });

  return (
    <div className="page-shell">
      <PageHeader
        title="Пользователи"
        description="Учётные записи и роли доступа."
        extra={
          <Button
            type="primary"
            onClick={() => {
              setEditing(null);
              form.setFieldsValue({ enabled: true, role: 'REGISTRAR' });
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
            placeholder="Логин"
            style={{ width: 220 }}
            onSearch={setSearch}
            onChange={(e) => {
              if (!e.target.value) setSearch('');
            }}
          />
          <Select
            allowClear
            placeholder="Роль"
            style={{ width: 200 }}
            value={role}
            options={(Object.keys(ROLE_LABELS) as Role[]).map((r) => ({
              value: r,
              label: ROLE_LABELS[r],
            }))}
            onChange={setRole}
          />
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
            { title: 'Логин', dataIndex: 'username' },
            {
              title: 'Роль',
              dataIndex: 'role',
              render: (v: Role) => ROLE_LABELS[v],
            },
            {
              title: 'Статус',
              dataIndex: 'enabled',
              render: (v: boolean) => (
                <ActiveStatusTag active={v} inactiveLabel="Отключён" />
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
                      username: row.username,
                      role: row.role,
                      enabled: row.enabled,
                      doctorId: row.doctorId,
                      patientId: row.patientId,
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
        title={editing ? 'Редактирование пользователя' : 'Новый пользователь'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item name="username" label="Логин" rules={[{ required: true }]}>
            <Input disabled={!!editing} />
          </Form.Item>
          {!editing && (
            <Form.Item
              name="temporaryPassword"
              label="Временный пароль"
              rules={[{ required: true, min: 8 }]}
            >
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item name="role" label="Роль" rules={[{ required: true }]}>
            <Select
              options={(Object.keys(ROLE_LABELS) as Role[]).map((r) => ({
                value: r,
                label: ROLE_LABELS[r],
              }))}
            />
          </Form.Item>
          {selectedRole === 'DOCTOR' && (
            <Form.Item name="doctorId" label="Связанный врач">
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                options={(doctorsQuery.data || []).map((d) => ({
                  value: d.id,
                  label: fullName(d),
                }))}
              />
            </Form.Item>
          )}
          {selectedRole === 'PATIENT' && (
            <Form.Item name="patientId" label="Связанный пациент">
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                options={(patientsQuery.data || []).map((p) => ({
                  value: p.id,
                  label: fullName(p),
                }))}
              />
            </Form.Item>
          )}
          {editing && (
            <Form.Item name="enabled" label="Активен" valuePropName="checked">
              <Switch />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}

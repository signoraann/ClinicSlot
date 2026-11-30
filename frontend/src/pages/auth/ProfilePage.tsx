import { Button, Card, Descriptions, Form, Input, Space, message } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/api';
import { ApiError } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { ROLE_LABELS } from '@/utils/format';

export function ProfilePage() {
  const { user } = useAuth();
  const [form] = Form.useForm();

  const mutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      message.success('Пароль изменён');
      form.resetFields();
    },
    onError: (err: unknown) => {
      message.error(err instanceof ApiError ? err.message : 'Не удалось изменить пароль');
    },
  });

  if (!user) return null;

  return (
    <div className="page-shell">
      <PageHeader title="Профиль" description="Данные учётной записи и смена пароля" />
      <Card title="Учётная запись">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="Логин">{user.username}</Descriptions.Item>
          <Descriptions.Item label="Роль">{ROLE_LABELS[user.role]}</Descriptions.Item>
          {user.displayName && (
            <Descriptions.Item label="ФИО">{user.displayName}</Descriptions.Item>
          )}
        </Descriptions>
      </Card>
      <Card title="Смена пароля">
        <Form
          form={form}
          layout="vertical"
          style={{ maxWidth: 420 }}
          onFinish={(values) => mutation.mutate(values)}
        >
          <Form.Item
            name="currentPassword"
            label="Текущий пароль"
            rules={[{ required: true, message: 'Введите текущий пароль' }]}
          >
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="Новый пароль"
            rules={[{ required: true, min: 8, message: 'Минимум 8 символов' }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item
            name="confirm"
            label="Подтверждение"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Подтвердите пароль' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                  return Promise.reject(new Error('Пароли не совпадают'));
                },
              }),
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={mutation.isPending}>
              Сохранить пароль
            </Button>
          </Space>
        </Form>
      </Card>
    </div>
  );
}

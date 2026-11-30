import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, DatePicker, Form, Input, message } from 'antd';
import { useState } from 'react';
import dayjs from 'dayjs';
import { useAuth } from '@/auth/AuthContext';
import { defaultHome } from '@/auth/ProtectedRoute';
import { ApiError } from '@/api/client';
import { AuthLayout } from '@/components/AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
      <AuthLayout
          wide
          title="Регистрация пациента"
          subtitle="Учётная запись нужна, чтобы записываться на приём и видеть свои записи"
      >
        {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}
        <Form
            layout="vertical"
            requiredMark={false}
            onFinish={async (values) => {
              setLoading(true);
              setError(null);
              try {
                const user = await register({
                  username: values.username,
                  password: values.password,
                  lastName: values.lastName,
                  firstName: values.firstName,
                  middleName: values.middleName,
                  phone: values.phone,
                  birthDate: values.birthDate
                      ? dayjs(values.birthDate).format('YYYY-MM-DD')
                      : undefined,
                });
                message.success('Регистрация выполнена');
                navigate(defaultHome(user.role), { replace: true });
              } catch (err) {
                if (err instanceof ApiError && err.fieldErrors) {
                  setError(Object.values(err.fieldErrors).join('; ') || err.message);
                } else {
                  setError(err instanceof ApiError ? err.message : 'Не удалось зарегистрироваться');
                }
              } finally {
                setLoading(false);
              }
            }}
        >
          <div className="form-grid">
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
            <Form.Item name="phone" label="Телефон" className="full">
              <Input placeholder="+375..." />
            </Form.Item>
            <Form.Item name="username" label="Логин" rules={[{ required: true, min: 3 }]}>
              <Input autoComplete="username" />
            </Form.Item>
            <Form.Item name="password" label="Пароль" rules={[{ required: true, min: 8 }]}>
              <Input.Password autoComplete="new-password" />
            </Form.Item>
          </div>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Зарегистрироваться
          </Button>
        </Form>
        <p className="auth-form__alt">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </AuthLayout>
  );
}

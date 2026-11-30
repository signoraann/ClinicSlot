import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, DatePicker, Form, Input, Typography, message } from 'antd';
import { useState } from 'react';
import dayjs from 'dayjs';
import { useAuth } from '@/auth/AuthContext';
import { defaultHome } from '@/auth/ProtectedRoute';
import { ApiError } from '@/api/client';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="brand-mark" style={{ marginBottom: 16 }}>
          <span className="cross">+</span>
          <span>ClinicSlot — запись на приём</span>
        </div>
        <Typography.Title level={3} className="page-header__title" style={{ marginTop: 0, marginBottom: 20 }}>
          Регистрация пациента
        </Typography.Title>
        {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}
        <Form
          layout="vertical"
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
            <Input placeholder="+375..." />
          </Form.Item>
          <Form.Item name="username" label="Логин" rules={[{ required: true, min: 3 }]}>
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" label="Пароль" rules={[{ required: true, min: 8 }]}>
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Зарегистрироваться
          </Button>
        </Form>
        <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0 }}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </Typography.Paragraph>
      </div>
    </div>
  );
}

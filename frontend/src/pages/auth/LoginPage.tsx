import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Form, Input, Typography, message } from 'antd';
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { defaultHome } from '@/auth/ProtectedRoute';
import { ApiError } from '@/api/client';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand-mark" style={{ marginBottom: 16 }}>
          <span className="cross">+</span>
          <span>ClinicSlot — запись на приём</span>
        </div>
        <Typography.Title level={3} className="page-header__title" style={{ marginTop: 0, marginBottom: 4 }}>
          Вход в систему
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="page-header__desc" style={{ marginBottom: 20 }}>
          Запись на приём и аналитика клиники
        </Typography.Paragraph>
        {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}
        <Form
          layout="vertical"
          onFinish={async (values: { username: string; password: string }) => {
            setLoading(true);
            setError(null);
            try {
              const user = await login(values);
              message.success('Вход выполнен');
              const from = (location.state as { from?: string } | null)?.from;
              navigate(from && from !== '/login' ? from : defaultHome(user.role), { replace: true });
            } catch (err) {
              setError(err instanceof ApiError ? err.message : 'Не удалось войти');
            } finally {
              setLoading(false);
            }
          }}
        >
          <Form.Item
            name="username"
            label="Логин"
            rules={[{ required: true, message: 'Введите логин' }]}
          >
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Пароль"
            rules={[{ required: true, message: 'Введите пароль' }]}
          >
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Войти
          </Button>
        </Form>
        <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0 }}>
          Нет аккаунта пациента? <Link to="/register">Зарегистрироваться</Link>
        </Typography.Paragraph>
      </div>
    </div>
  );
}

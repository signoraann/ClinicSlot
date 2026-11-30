import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Form, Input, message } from 'antd';
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { defaultHome } from '@/auth/ProtectedRoute';
import { ApiError } from '@/api/client';
import { AuthLayout } from '@/components/AuthLayout';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
      <AuthLayout title="Вход в систему" subtitle="Запись на приём и аналитика клиники">
        {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}
        <Form
            layout="vertical"
            requiredMark={false}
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
        <p className="auth-form__alt">
          Нет аккаунта пациента? <Link to="/register">Зарегистрироваться</Link>
        </p>
      </AuthLayout>
  );
}

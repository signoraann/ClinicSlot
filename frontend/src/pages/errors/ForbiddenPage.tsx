import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { defaultHome } from '@/auth/ProtectedRoute';

export function ForbiddenPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <Result
      status="403"
      title="403"
      subTitle="У вас нет доступа к этой странице."
      extra={
        <Button type="primary" onClick={() => navigate(user ? defaultHome(user.role) : '/login')}>
          На главную
        </Button>
      }
    />
  );
}

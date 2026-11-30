import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from './AuthContext';
import type { Role } from '@/types';

interface Props {
  roles?: Role[];
}

export function ProtectedRoute({ roles }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <Spin size="large" tip="Загрузка сессии..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}

export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (user) {
    return <Navigate to={defaultHome(user.role)} replace />;
  }
  return <>{children}</>;
}

export function defaultHome(role: Role): string {
  switch (role) {
    case 'ADMIN':
      return '/analytics/overview';
    case 'REGISTRAR':
      return '/appointments';
    case 'DOCTOR':
      return '/my/schedule';
    case 'PATIENT':
      return '/booking';
    default:
      return '/';
  }
}

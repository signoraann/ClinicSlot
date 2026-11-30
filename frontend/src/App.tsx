import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestOnly, ProtectedRoute, defaultHome } from '@/auth/ProtectedRoute';
import { useAuth } from '@/auth/AuthContext';
import { AppLayout } from '@/layouts/AppLayout';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ProfilePage } from '@/pages/auth/ProfilePage';
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage';
import { NotFoundPage } from '@/pages/errors/NotFoundPage';
import { OverviewPage } from '@/pages/analytics/OverviewPage';
import { DoctorLoadPage } from '@/pages/analytics/DoctorLoadPage';
import { ServicesPage } from '@/pages/analytics/ServicesPage';
import { CancellationsPage } from '@/pages/analytics/CancellationsPage';
import { WaitingTimePage } from '@/pages/analytics/WaitingTimePage';
import { AppointmentsPage } from '@/pages/appointments/AppointmentsPage';
import { AppointmentDetailPage } from '@/pages/appointments/AppointmentDetailPage';
import { BookingWizardPage } from '@/pages/appointments/BookingWizardPage';
import { PatientsPage } from '@/pages/patients/PatientsPage';
import { DoctorsPage } from '@/pages/doctors/DoctorsPage';
import { SchedulePage } from '@/pages/schedule/SchedulePage';
import { ReferencesPage } from '@/pages/references/ReferencesPage';
import { UsersPage } from '@/pages/users/UsersPage';
import { ReportsPage } from '@/pages/reports/ReportsPage';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={defaultHome(user.role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnly>
            <RegisterPage />
          </GuestOnly>
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/403" element={<ForbiddenPage />} />

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/analytics/overview" element={<OverviewPage />} />
            <Route path="/analytics/doctor-load" element={<DoctorLoadPage />} />
            <Route path="/analytics/services" element={<ServicesPage />} />
            <Route path="/analytics/cancellations" element={<CancellationsPage />} />
            <Route path="/analytics/waiting-time" element={<WaitingTimePage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/references" element={<ReferencesPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['ADMIN', 'REGISTRAR']} />}>
            <Route path="/patients" element={<PatientsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['ADMIN', 'REGISTRAR']} />}>
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['DOCTOR']} />}>
            <Route path="/my/schedule" element={<SchedulePage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['DOCTOR', 'PATIENT']} />}>
            <Route path="/my/appointments" element={<AppointmentsPage />} />
          </Route>

          <Route
            element={<ProtectedRoute roles={['ADMIN', 'REGISTRAR', 'DOCTOR', 'PATIENT']} />}
          >
            <Route path="/appointments/:id" element={<AppointmentDetailPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['ADMIN', 'REGISTRAR', 'PATIENT']} />}>
            <Route path="/booking" element={<BookingWizardPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

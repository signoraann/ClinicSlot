import {
  BarChartOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  MedicineBoxOutlined,
  ScheduleOutlined,
  TeamOutlined,
  UserOutlined,
  BookOutlined,
  LineChartOutlined,
  CloseCircleOutlined,
  FieldTimeOutlined,
  ProfileOutlined,
} from '@ant-design/icons';
import type { Role } from '@/types';
import type { MenuProps } from 'antd';

type MenuItem = Required<MenuProps>['items'][number];

export function getMenuItems(role: Role): MenuItem[] {
  switch (role) {
    case 'ADMIN':
      return [
        {
          key: 'analytics',
          icon: <BarChartOutlined />,
          label: 'Аналитика',
          children: [
            { key: '/analytics/overview', icon: <LineChartOutlined />, label: 'Обзор потока' },
            { key: '/analytics/doctor-load', icon: <MedicineBoxOutlined />, label: 'Загрузка врачей' },
            { key: '/analytics/services', icon: <BookOutlined />, label: 'Услуги и специальности' },
            {
              key: '/analytics/cancellations',
              icon: <CloseCircleOutlined />,
              label: 'Отмены и неявки',
            },
            {
              key: '/analytics/waiting-time',
              icon: <FieldTimeOutlined />,
              label: 'Время ожидания',
            },
          ],
        },
        { key: '/appointments', icon: <CalendarOutlined />, label: 'Записи на приём' },
        { key: '/schedule', icon: <ScheduleOutlined />, label: 'Расписание врачей' },
        { key: '/patients', icon: <TeamOutlined />, label: 'Пациенты' },
        { key: '/doctors', icon: <MedicineBoxOutlined />, label: 'Врачи' },
        { key: '/references', icon: <BookOutlined />, label: 'Справочники' },
        { key: '/users', icon: <UserOutlined />, label: 'Пользователи' },
        { key: '/reports', icon: <FileTextOutlined />, label: 'Отчёты' },
      ];
    case 'REGISTRAR':
      return [
        { key: '/appointments', icon: <CalendarOutlined />, label: 'Записи' },
        { key: '/booking', icon: <ClockCircleOutlined />, label: 'Новая запись' },
        { key: '/schedule', icon: <ScheduleOutlined />, label: 'Расписание' },
        { key: '/patients', icon: <TeamOutlined />, label: 'Пациенты' },
      ];
    case 'DOCTOR':
      return [
        { key: '/my/schedule', icon: <ScheduleOutlined />, label: 'Моё расписание' },
        { key: '/my/appointments', icon: <CalendarOutlined />, label: 'Мои приёмы' },
      ];
    case 'PATIENT':
      return [
        { key: '/booking', icon: <ClockCircleOutlined />, label: 'Запись на приём' },
        { key: '/my/appointments', icon: <CalendarOutlined />, label: 'Мои записи' },
        { key: '/profile', icon: <ProfileOutlined />, label: 'Профиль' },
      ];
    default:
      return [];
  }
}

export function openKeysForPath(pathname: string): string[] {
  if (pathname.startsWith('/analytics')) return ['analytics'];
  return [];
}

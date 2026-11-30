import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button, Dropdown, Layout, Menu } from 'antd';
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useAuth } from '@/auth/AuthContext';
import { getMenuItems, openKeysForPath } from './menuConfig';
import { ROLE_LABELS } from '@/utils/format';

const { Header, Sider, Content } = Layout;

function initialsOf(name: string): string {
  return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
}

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const items = useMemo(() => (user ? getMenuItems(user.role) : []), [user]);
  const selectedKey = useMemo(() => {
    const path = location.pathname;
    if (path.startsWith('/appointments/')) return '/appointments';
    return path;
  }, [location.pathname]);

  if (!user) return null;

  const displayName = user.displayName || user.username;

  return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
            className="app-sider no-print"
            theme="dark"
            collapsible
            collapsed={collapsed}
            trigger={null}
            width={232}
            breakpoint="lg"
            onBreakpoint={(broken) => setCollapsed(broken)}
        >
          <div className="app-sider-brand">
            <Link to="/" style={{ textDecoration: 'none' }}>
              <div className="brand-mark">
                <span className="cross">+</span>
                {!collapsed && <span>ClinicSlot</span>}
              </div>
            </Link>
          </div>
          <Menu
              mode="inline"
              theme="dark"
              selectedKeys={[selectedKey]}
              defaultOpenKeys={openKeysForPath(location.pathname)}
              items={items}
              onClick={({ key }) => {
                if (key.startsWith('/')) navigate(key);
              }}
              style={{ borderInlineEnd: 'none' }}
          />
        </Sider>
        <Layout>
          <Header className="app-header no-print">
            <div className="app-header__left">
              <Button
                  type="text"
                  icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  onClick={() => setCollapsed((v) => !v)}
                  aria-label={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
              />
              <span className="app-header__date">
              {dayjs().format('dddd, D MMMM YYYY')}
            </span>
            </div>
            <div className="app-header__right">
              <div className="app-header__user">
                <div className="app-header__user-name">{displayName}</div>
                <div className="app-header__user-role">{ROLE_LABELS[user.role]}</div>
              </div>
              <Dropdown
                  trigger={['click']}
                  menu={{
                    items: [
                      {
                        key: 'profile',
                        icon: <UserOutlined />,
                        label: 'Профиль',
                        onClick: () => navigate('/profile'),
                      },
                      {
                        key: 'logout',
                        icon: <LogoutOutlined />,
                        label: 'Выйти',
                        onClick: () => {
                          void logout().then(() => navigate('/login'));
                        },
                      },
                    ],
                  }}
              >
                <button type="button" className="app-initials" aria-label="Меню пользователя">
                  {initialsOf(displayName)}
                </button>
              </Dropdown>
            </div>
          </Header>
          <Content className="content-wrap">
            <Outlet />
          </Content>
        </Layout>
      </Layout>
  );
}

import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Button, Dropdown, Layout, Menu, Space } from 'antd';
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '@/auth/AuthContext';
import { getMenuItems, openKeysForPath } from './menuConfig';
import { ROLE_LABELS } from '@/utils/format';

const { Header, Sider, Content } = Layout;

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

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        className="app-sider no-print"
        collapsible
        collapsed={collapsed}
        trigger={null}
        width={248}
        breakpoint="lg"
        onBreakpoint={(broken) => setCollapsed(broken)}
      >
        <div className="app-sider-brand">
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div className="brand-mark" style={{ fontSize: collapsed ? 0 : 16 }}>
              <span className="cross">+</span>
              {!collapsed && <span>ClinicSlot</span>}
            </div>
          </Link>
        </div>
        <Menu
          mode="inline"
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
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
          />
          <Space size={12}>
            <div className="app-header__user">
              <div className="app-header__user-name">{user.displayName || user.username}</div>
              <div className="app-header__user-role">{ROLE_LABELS[user.role]}</div>
            </div>
            <Dropdown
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
              <Avatar className="app-avatar" icon={<UserOutlined />} />
            </Dropdown>
          </Space>
        </Header>
        <Content className="content-wrap">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

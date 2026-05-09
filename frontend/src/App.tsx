import {
  ApartmentOutlined,
  AuditOutlined,
  BarChartOutlined,
  BookOutlined,
  CrownOutlined,
  DashboardOutlined,
  FlagOutlined,
  LogoutOutlined,
  MessageOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { App as AntdApp, Avatar, Button, ConfigProvider, Dropdown, Layout, Menu, Spin, Tag } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import type { ReactElement } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, roleName, useAuth } from './auth';
import DashboardPage from './pages/DashboardPage';
import DepartmentsPage from './pages/DepartmentsPage';
import EmployeesPage from './pages/EmployeesPage';
import PerformancePage from './pages/PerformancePage';
import TrainingPage from './pages/TrainingPage';
import PromotionPage from './pages/PromotionPage';
import GoalsPage from './pages/GoalsPage';
import FeedbackPage from './pages/FeedbackPage';
import ProfilePage from './pages/ProfilePage';
import AuditPage from './pages/AuditPage';
import LoginPage from './pages/LoginPage';
import './App.css';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/dashboard', label: '统计看板', icon: <DashboardOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN', 'DEPARTMENT_HEAD', 'EMPLOYEE'] },
  { key: '/employees', label: '员工档案', icon: <TeamOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN', 'DEPARTMENT_HEAD', 'EMPLOYEE'] },
  { key: '/performance', label: '绩效评分', icon: <BarChartOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN', 'DEPARTMENT_HEAD', 'EMPLOYEE'] },
  { key: '/training', label: '培训记录', icon: <BookOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN', 'DEPARTMENT_HEAD', 'EMPLOYEE'] },
  { key: '/promotion', label: '晋升观察', icon: <CrownOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN', 'DEPARTMENT_HEAD'] },
  { key: '/goals', label: '目标任务', icon: <FlagOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN', 'DEPARTMENT_HEAD', 'EMPLOYEE'] },
  { key: '/feedback', label: '反馈记录', icon: <MessageOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN', 'DEPARTMENT_HEAD', 'EMPLOYEE'] },
  { key: '/departments', label: '组织部门', icon: <ApartmentOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN'] },
  { key: '/audit', label: '审计日志', icon: <AuditOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN'] },
  { key: '/profile', label: '个人中心', icon: <UserOutlined />, roles: ['SYSTEM_ADMIN', 'HR_ADMIN', 'DEPARTMENT_HEAD', 'EMPLOYEE'] },
];

function RequireAuth({ children }: { children: ReactElement }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="boot-loading">
        <Spin size="large" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const visibleItems = menuItems.filter((item) => user && item.roles.includes(user.role));

  return (
    <Layout className="app-shell">
      <Sider className="app-sider" width={248} breakpoint="lg" collapsedWidth={0}>
        <div className="brand-panel">
          <div className="brand-mark">HR</div>
          <div>
            <strong>成长绩效中枢</strong>
            <span>Talent Growth Hub</span>
          </div>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[visibleItems.find((item) => location.pathname.startsWith(item.key))?.key || '/dashboard']}
          items={visibleItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header className="app-header">
          <div>
            <div className="header-title">员工成长档案与绩效评估系统</div>
            <div className="header-subtitle">成长计划、绩效评分、培训成果与晋升观察统一管理</div>
          </div>
          <Dropdown
            menu={{
              items: [
                { key: 'profile', label: '个人中心', icon: <UserOutlined />, onClick: () => navigate('/profile') },
                { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, onClick: logout },
              ],
            }}
          >
            <Button type="text" className="user-button">
              <Avatar size={34} icon={<UserOutlined />} src={user?.avatarUrl || undefined} />
              <span>{user?.name}</span>
              <Tag color="green">{roleName(user?.role)}</Tag>
            </Button>
          </Dropdown>
        </Header>
        <Content className="app-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/performance" element={<PerformancePage />} />
            <Route path="/training" element={<TrainingPage />} />
            <Route path="/promotion" element={<PromotionPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

function RoutesRoot() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#176b57',
          colorSuccess: '#1f8f6f',
          borderRadius: 8,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        components: {
          Table: { headerBg: '#f3f7f4', headerColor: '#26352f' },
          Menu: { itemSelectedBg: '#e7f3ed', itemSelectedColor: '#176b57' },
        },
      }}
    >
      <AntdApp>
        <AuthProvider>
          <BrowserRouter>
            <RoutesRoot />
          </BrowserRouter>
        </AuthProvider>
      </AntdApp>
    </ConfigProvider>
  );
}

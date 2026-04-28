import { Routes, Route } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import PatientHome from './pages/patient/Home';
import PatientAppointments from './pages/patient/Appointments';
import AdminSchedule from './pages/admin/Schedule';
import AdminAppointments from './pages/admin/Appointments';
import AdminTodayQueue from './pages/admin/TodayQueue';

const { Header, Content, Sider } = Layout;

function PatientLayout() {
  const location = useLocation();
  
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ color: 'white', fontSize: '20px', marginRight: '40px' }}>
          🏥 医院预约挂号系统
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          style={{ flex: 1, minWidth: 0 }}
        >
          <Menu.Item key="/">
            <Link to="/">预约挂号</Link>
          </Menu.Item>
          <Menu.Item key="/appointments">
            <Link to="/appointments">我的预约</Link>
          </Menu.Item>
          <Menu.Item key="/admin" style={{ marginLeft: 'auto' }}>
            <Link to="/admin">管理端入口</Link>
          </Menu.Item>
        </Menu>
      </Header>
      <Layout>
        <Content style={{ padding: '24px', background: '#f0f2f5' }}>
          <Routes>
            <Route path="/" element={<PatientHome />} />
            <Route path="/appointments" element={<PatientAppointments />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

function AdminLayout() {
  const location = useLocation();
  
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ color: 'white', fontSize: '20px', marginRight: '40px' }}>
          🏥 医院预约挂号系统 - 管理端
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          style={{ flex: 1, minWidth: 0 }}
        >
          <Menu.Item key="/admin">
            <Link to="/admin">排班管理</Link>
          </Menu.Item>
          <Menu.Item key="/admin/appointments">
            <Link to="/admin/appointments">预约列表</Link>
          </Menu.Item>
          <Menu.Item key="/admin/today-queue">
            <Link to="/admin/today-queue">今日叫号</Link>
          </Menu.Item>
          <Menu.Item key="/" style={{ marginLeft: 'auto' }}>
            <Link to="/">患者端入口</Link>
          </Menu.Item>
        </Menu>
      </Header>
      <Layout>
        <Content style={{ padding: '24px', background: '#f0f2f5' }}>
          <Routes>
            <Route path="/" element={<AdminSchedule />} />
            <Route path="/appointments" element={<AdminAppointments />} />
            <Route path="/today-queue" element={<AdminTodayQueue />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminLayout />} />
      <Route path="/*" element={<PatientLayout />} />
    </Routes>
  );
}

export default App;

import { BarChartOutlined, BookOutlined, SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons';
import { Button, Form, Input } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const onFinish = async (values: { username: string; password: string }) => {
    setSubmitting(true);
    try {
      await login(values.username, values.password);
      navigate('/dashboard', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <div className="login-logo">HR</div>
          <div className="login-kicker">员工成长档案与绩效评估系统</div>
          <h1>让成长记录、绩效反馈与晋升观察形成闭环</h1>
          <p>
            面向 HR、部门主管和员工的统一工作台，沉淀成长计划、培训成果、目标进度和绩效参考。
          </p>
          <div className="login-metrics">
            <div><TeamOutlined /><strong>档案建模</strong><span>组织、岗位与成长计划统一维护</span></div>
            <div><BarChartOutlined /><strong>绩效周期</strong><span>评分、建议与目标完成同步跟踪</span></div>
            <div><BookOutlined /><strong>培训成果</strong><span>学习记录沉淀为能力标签</span></div>
            <div><SafetyCertificateOutlined /><strong>晋升观察</strong><span>候选名单按周期归档复盘</span></div>
          </div>
        </div>
        <div className="login-form-panel">
          <div className="form-title">
            <span>安全登录</span>
            <h2>进入 HR 工作台</h2>
          </div>
          <Form layout="vertical" size="large" onFinish={onFinish} autoComplete="off">
            <Form.Item label="用户名" name="username" rules={[{ required: true, message: '请输入用户名' }]}>
              <Input placeholder="请输入用户名" autoComplete="username" />
            </Form.Item>
            <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password placeholder="请输入密码" autoComplete="current-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting} className="login-submit">
              登录系统
            </Button>
          </Form>
        </div>
      </section>
    </main>
  );
}


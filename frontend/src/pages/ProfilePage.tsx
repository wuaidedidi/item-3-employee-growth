import { LockOutlined, SaveOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Button, Card, Form, Input, Row, Col, Tabs, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { api, showSuccess } from '../api';
import { roleName, useAuth } from '../auth';
import type { CurrentUser } from '../types';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    profileForm.setFieldsValue(user || {});
  }, [user, profileForm]);

  const saveProfile = async (values: Partial<CurrentUser>) => {
    setSaving(true);
    try {
      const next = await api.patch<never, CurrentUser>('/auth/profile', values);
      setUser(next);
      showSuccess('个人资料已更新');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (values: { oldPassword: string; newPassword: string }) => {
    setSaving(true);
    try {
      await api.patch('/auth/password', values);
      passwordForm.resetFields();
      showSuccess('密码已更新');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-heading"><div><h1>个人中心</h1></div></div>
      <Card className="profile-card">
        <div className="profile-hero">
          <Avatar size={68} icon={<UserOutlined />} src={user?.avatarUrl || undefined} />
          <div>
            <h2>{user?.name}</h2>
            <div className="profile-meta">
              <Tag color="green">{roleName(user?.role)}</Tag>
              <span>{user?.departmentName || '总部'}</span>
              <span>{user?.employeeNo || '管理账号'}</span>
            </div>
          </div>
        </div>
        <Tabs
          items={[
            {
              key: 'profile',
              label: '基础资料',
              children: (
                <Form form={profileForm} layout="vertical" onFinish={saveProfile} className="profile-form">
                  <Row gutter={18}>
                    <Col xs={24} md={12}>
                      <Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}>
                        <Input maxLength={20} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="手机号"
                        name="phone"
                        rules={[{ pattern: /^$|^1[3-9]\d{9}$/, message: '手机号格式不正确' }]}
                      >
                        <Input maxLength={11} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="邮箱"
                        name="email"
                        rules={[{ type: 'email', message: '邮箱格式不正确' }]}
                      >
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="头像地址" name="avatarUrl">
                        <Input placeholder="可填写图片地址" />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Button type="primary" icon={<SaveOutlined />} htmlType="submit" loading={saving}>保存资料</Button>
                </Form>
              ),
            },
            {
              key: 'password',
              label: '修改密码',
              children: (
                <Form form={passwordForm} layout="vertical" onFinish={changePassword} className="password-form">
                  <Form.Item label="旧密码" name="oldPassword" rules={[{ required: true, message: '请输入旧密码' }, { min: 6, message: '旧密码至少 6 位' }]}>
                    <Input.Password />
                  </Form.Item>
                  <Form.Item label="新密码" name="newPassword" rules={[{ required: true, message: '请输入新密码' }, { min: 6, message: '新密码至少 6 位' }]}>
                    <Input.Password />
                  </Form.Item>
                  <Button type="primary" icon={<LockOutlined />} htmlType="submit" loading={saving}>更新密码</Button>
                </Form>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}


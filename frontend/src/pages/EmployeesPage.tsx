import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Form, Input, Popconfirm, Select, Space, Table, Tag } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { api, showSuccess } from '../api';
import { useAuth } from '../auth';
import type { Department, Employee } from '../types';
import { canHrManage, canManage, formatDate, growthStatusText, tagList } from './pageUtils';

export default function EmployeesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [form] = Form.useForm();
  const editable = canHrManage(user?.role);

  const departmentOptions = useMemo(
    () => departments.map((item) => ({ label: item.name, value: item.id })),
    [departments],
  );

  const load = async () => {
    setLoading(true);
    try {
      const [employeeList, departmentList] = await Promise.all([
        api.get<never, Employee[]>('/employees', { params: { keyword } }),
        api.get<never, Department[]>('/departments'),
      ]);
      setItems(employeeList);
      setDepartments(departmentList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (values: any) => {
    if (editing) {
      await api.patch(`/employees/${editing.id}`, values);
      showSuccess('员工档案已更新');
    } else {
      await api.post('/employees', values);
      showSuccess('员工档案已创建');
    }
    setOpen(false);
    await load();
  };

  const planAction = async (employeeId: number, action: string, message: string) => {
    await api.post(`/employees/${employeeId}/${action}`);
    showSuccess(message);
    await load();
  };

  const remove = async (id: number) => {
    await api.delete(`/employees/${id}`);
    showSuccess('员工档案已删除');
    await load();
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h1>员工档案管理</h1></div>
        <Space wrap>
          <Input.Search placeholder="搜索姓名、工号或岗位" allowClear value={keyword} onChange={(e) => setKeyword(e.target.value)} onSearch={load} />
          <Button icon={<ReloadOutlined />} onClick={load}>刷新</Button>
          {editable && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}>
              HR 建档
            </Button>
          )}
        </Space>
      </div>
      <Card className="panel-card">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 1180 }}
          pagination={{ showSizeChanger: true, pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          columns={[
            { title: '员工', dataIndex: 'name', width: 120 },
            { title: '工号', dataIndex: 'employeeNo', width: 130 },
            { title: '部门', dataIndex: ['department', 'name'], width: 150 },
            { title: '岗位', dataIndex: 'position', width: 170 },
            { title: '入职日期', dataIndex: 'hireDate', width: 130, render: formatDate },
            { title: '成长计划', dataIndex: 'growthPlanStatus', width: 130, render: (value) => <Tag color="green">{growthStatusText[value] || value}</Tag> },
            { title: '培训学时', dataIndex: 'trainingHours', width: 110, render: (value) => `${value}h` },
            { title: '能力标签', dataIndex: 'capabilityTags', width: 220, render: tagList },
            {
              title: '操作',
              fixed: 'right',
              width: 300,
              render: (_, record) => (
                <Space wrap>
                  {editable && <Button size="small" onClick={() => {
                    setEditing(record);
                    form.setFieldsValue({ ...record, capabilityTagsText: Array.isArray(record.capabilityTags) ? record.capabilityTags.join('，') : '' });
                    setOpen(true);
                  }}>编辑</Button>}
                  {canManage(user?.role) && record.growthPlanStatus === 'PENDING_CONFIRMATION' && (
                    <Button size="small" onClick={() => planAction(record.id, 'confirm-plan', '成长计划已确认')}>主管确认</Button>
                  )}
                  {record.growthPlanStatus === 'CONFIRMED' && (user?.employeeId === record.id || editable) && (
                    <Button size="small" type="primary" onClick={() => planAction(record.id, 'receive-plan', '成长计划已接收')}>员工接收</Button>
                  )}
                  {editable && (
                    <Popconfirm title="确认删除该员工档案？" onConfirm={() => remove(record.id)} okText="删除" cancelText="取消">
                      <Button size="small" danger>删除</Button>
                    </Popconfirm>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </Card>
      <Drawer title={editing ? '编辑员工档案' : 'HR 建档'} open={open} width={560} onClose={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={submit}>
          <div className="form-grid">
            <Form.Item label="工号" name="employeeNo" rules={[{ required: true, message: '请输入工号' }]}>
              <Input placeholder="EMP-1001" />
            </Form.Item>
            <Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}>
              <Input placeholder="请输入员工姓名" />
            </Form.Item>
            <Form.Item label="部门" name="departmentId" rules={[{ required: true, message: '请选择部门' }]}>
              <Select placeholder="请选择部门" options={departmentOptions} />
            </Form.Item>
            <Form.Item label="岗位" name="position" rules={[{ required: true, message: '请输入岗位' }]}>
              <Input placeholder="例如：绩效运营专家" />
            </Form.Item>
          </div>
          <Form.Item label="成长计划" name="growthPlan">
            <Input.TextArea rows={4} placeholder="请输入成长计划、阶段目标或主管关注点" />
          </Form.Item>
          <Form.Item label="能力标签" name="capabilityTagsText">
            <Input placeholder="用逗号分隔，例如：组织协同，项目交付，绩效辅导" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>保存档案</Button>
        </Form>
      </Drawer>
    </div>
  );
}


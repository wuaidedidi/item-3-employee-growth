import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Form, Input, InputNumber, Select, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { api, showSuccess } from '../api';
import { useAuth } from '../auth';
import type { Employee } from '../types';
import { canManage, commonStatusText, employeeOptions, formatDate } from './pageUtils';

export default function PerformancePage() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [list, employeeList] = await Promise.all([
        api.get<never, any[]>('/performance-reviews'),
        api.get<never, Employee[]>('/employees'),
      ]);
      setItems(list);
      setEmployees(employeeList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (values: any) => {
    await api.post('/performance-reviews', values);
    showSuccess('绩效评分已提交');
    setOpen(false);
    form.resetFields();
    await load();
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h1>绩效评分管理</h1></div>
        {canManage(user?.role) && <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>新增评分</Button>}
      </div>
      <Card className="panel-card">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 980 }}
          pagination={{ showSizeChanger: true, pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          columns={[
            { title: '员工', dataIndex: ['employee', 'name'], width: 120 },
            { title: '部门', dataIndex: ['employee', 'department', 'name'], width: 150 },
            { title: '评估月份', dataIndex: 'reviewMonth', width: 120 },
            { title: '评分', dataIndex: 'score', width: 100, render: (value) => <strong>{value}</strong> },
            { title: '状态', dataIndex: 'status', width: 110, render: (value) => <Tag color="green">{commonStatusText[value] || value}</Tag> },
            { title: '评估人', dataIndex: ['reviewer', 'name'], width: 120 },
            { title: '评估日期', dataIndex: 'reviewDate', width: 130, render: formatDate },
            { title: '建议', dataIndex: 'suggestion', ellipsis: true },
          ]}
        />
      </Card>
      <Drawer title="新增绩效评分" open={open} width={520} onClose={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={submit} initialValues={{ score: 85, status: 'COMPLETED' }}>
          <Form.Item label="员工" name="employeeId" rules={[{ required: true, message: '请选择员工' }]}>
            <Select showSearch placeholder="请选择员工" options={employeeOptions(employees)} optionFilterProp="label" />
          </Form.Item>
          <div className="form-grid">
            <Form.Item label="评估月份" name="reviewMonth" rules={[{ required: true, message: '请输入评估月份' }]}>
              <Input placeholder="2026-05" />
            </Form.Item>
            <Form.Item label="评分" name="score" rules={[{ required: true, message: '请输入评分' }]}>
              <InputNumber min={0} max={100} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item label="建议" name="suggestion">
            <Input.TextArea rows={4} placeholder="请输入绩效建议或下一周期关注点" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>保存评分</Button>
        </Form>
      </Drawer>
    </div>
  );
}

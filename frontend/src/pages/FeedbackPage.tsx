import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Form, Input, Select, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { api, showSuccess } from '../api';
import type { Employee } from '../types';
import { commonStatusText, employeeOptions, formatDateTime } from './pageUtils';

export default function FeedbackPage() {
  const [items, setItems] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [list, employeeList] = await Promise.all([
        api.get<never, any[]>('/feedback-logs'),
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
    await api.post('/feedback-logs', values);
    showSuccess('反馈记录已保存');
    setOpen(false);
    form.resetFields();
    await load();
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h1>反馈记录管理</h1></div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>新增反馈</Button>
      </div>
      <Card className="panel-card">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 960 }}
          pagination={{ showSizeChanger: true, pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          columns={[
            { title: '员工', dataIndex: ['employee', 'name'], width: 120 },
            { title: '类型', dataIndex: 'type', width: 120, render: (value) => <Tag color={value === 'POSITIVE' ? 'green' : 'orange'}>{commonStatusText[value] || value}</Tag> },
            { title: '来源', dataIndex: ['source', 'name'], width: 120, render: (value) => value || '系统' },
            { title: '反馈内容', dataIndex: 'content', ellipsis: true },
            { title: '跟进措施', dataIndex: 'followUpAction', ellipsis: true },
            { title: '记录时间', dataIndex: 'createdAt', width: 170, render: formatDateTime },
          ]}
        />
      </Card>
      <Drawer title="新增反馈记录" open={open} width={540} onClose={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={submit} initialValues={{ type: 'POSITIVE' }}>
          <Form.Item label="员工" name="employeeId" rules={[{ required: true, message: '请选择员工' }]}>
            <Select showSearch placeholder="请选择员工" options={employeeOptions(employees)} optionFilterProp="label" />
          </Form.Item>
          <Form.Item label="反馈类型" name="type" rules={[{ required: true, message: '请选择反馈类型' }]}>
            <Select options={[{ label: '正向反馈', value: 'POSITIVE' }, { label: '改进建议', value: 'IMPROVEMENT' }]} />
          </Form.Item>
          <Form.Item label="反馈内容" name="content" rules={[{ required: true, message: '请输入反馈内容' }]}>
            <Input.TextArea rows={4} placeholder="请输入具体反馈事实" />
          </Form.Item>
          <Form.Item label="跟进措施" name="followUpAction">
            <Input.TextArea rows={3} placeholder="请输入后续跟进方式" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>保存反馈</Button>
        </Form>
      </Drawer>
    </div>
  );
}


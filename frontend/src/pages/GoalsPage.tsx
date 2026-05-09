import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Form, Input, InputNumber, Select, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { api, showSuccess } from '../api';
import type { Employee } from '../types';
import { commonStatusText, employeeOptions, formatDate } from './pageUtils';

export default function GoalsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [list, employeeList] = await Promise.all([
        api.get<never, any[]>('/goal-tasks'),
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
    await api.post('/goal-tasks', values);
    showSuccess('目标任务已创建');
    setOpen(false);
    form.resetFields();
    await load();
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h1>目标任务跟踪</h1></div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>新建目标</Button>
      </div>
      <Card className="panel-card">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 1060 }}
          pagination={{ showSizeChanger: true, pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          columns={[
            { title: '员工', dataIndex: ['employee', 'name'], width: 120 },
            { title: '任务', dataIndex: 'title', width: 220 },
            { title: '分类', dataIndex: 'category', width: 120 },
            { title: '优先级', dataIndex: 'priority', width: 100 },
            { title: '进度', dataIndex: 'progress', width: 100, render: (value) => `${value}%` },
            { title: '状态', dataIndex: 'status', width: 120, render: (value) => <Tag color="green">{commonStatusText[value] || value}</Tag> },
            { title: '截止日期', dataIndex: 'dueDate', width: 130, render: formatDate },
            { title: '说明', dataIndex: 'description', ellipsis: true },
          ]}
        />
      </Card>
      <Drawer title="新建目标任务" open={open} width={540} onClose={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={submit} initialValues={{ priority: '中', progress: 0, status: 'NOT_STARTED' }}>
          <Form.Item label="员工" name="employeeId" rules={[{ required: true, message: '请选择员工' }]}>
            <Select showSearch placeholder="请选择员工" options={employeeOptions(employees)} optionFilterProp="label" />
          </Form.Item>
          <Form.Item label="任务标题" name="title" rules={[{ required: true, message: '请输入任务标题' }]}>
            <Input placeholder="例如：完成关键岗位胜任力模型梳理" />
          </Form.Item>
          <div className="form-grid">
            <Form.Item label="分类" name="category" rules={[{ required: true, message: '请输入分类' }]}>
              <Input placeholder="成长计划" />
            </Form.Item>
            <Form.Item label="进度" name="progress" rules={[{ required: true, message: '请输入进度' }]}>
              <InputNumber min={0} max={100} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item label="描述" name="description">
            <Input.TextArea rows={4} placeholder="请输入任务说明或验收标准" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>保存目标</Button>
        </Form>
      </Drawer>
    </div>
  );
}


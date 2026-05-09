import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Form, Input, InputNumber, Select, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { api, showSuccess } from '../api';
import type { Employee } from '../types';
import { commonStatusText, employeeOptions, formatDate } from './pageUtils';

export default function TrainingPage() {
  const [items, setItems] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [list, employeeList] = await Promise.all([
        api.get<never, any[]>('/training-records'),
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
    await api.post('/training-records', values);
    showSuccess('培训记录已保存，能力标签已同步更新');
    setOpen(false);
    form.resetFields();
    await load();
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h1>培训课程记录</h1></div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>记录培训</Button>
      </div>
      <Card className="panel-card">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 1040 }}
          pagination={{ showSizeChanger: true, pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          columns={[
            { title: '员工', dataIndex: ['employee', 'name'], width: 120 },
            { title: '课程', dataIndex: 'title', width: 180 },
            { title: '机构', dataIndex: 'provider', width: 150 },
            { title: '状态', dataIndex: 'status', width: 110, render: (value) => <Tag color="green">{commonStatusText[value] || value}</Tag> },
            { title: '得分', dataIndex: 'score', width: 90 },
            { title: '学时', dataIndex: 'hours', width: 90, render: (value) => `${value}h` },
            { title: '完成日期', dataIndex: 'completedAt', width: 130, render: formatDate },
            { title: '学习成果', dataIndex: 'resultSummary', ellipsis: true },
          ]}
        />
      </Card>
      <Drawer title="记录培训成果" open={open} width={540} onClose={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={submit} initialValues={{ status: 'COMPLETED', score: 90, hours: 8 }}>
          <Form.Item label="员工" name="employeeId" rules={[{ required: true, message: '请选择员工' }]}>
            <Select showSearch placeholder="请选择员工" options={employeeOptions(employees)} optionFilterProp="label" />
          </Form.Item>
          <Form.Item label="课程名称" name="title" rules={[{ required: true, message: '请输入课程名称' }]}>
            <Input placeholder="例如：高绩效目标拆解工作坊" />
          </Form.Item>
          <div className="form-grid">
            <Form.Item label="培训机构" name="provider" rules={[{ required: true, message: '请输入培训机构' }]}>
              <Input placeholder="内训学院" />
            </Form.Item>
            <Form.Item label="学时" name="hours" rules={[{ required: true, message: '请输入学时' }]}>
              <InputNumber min={1} max={120} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item label="学习成果" name="resultSummary">
            <Input.TextArea rows={4} placeholder="请输入学习成果、实践转化或证书信息" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>保存记录</Button>
        </Form>
      </Drawer>
    </div>
  );
}


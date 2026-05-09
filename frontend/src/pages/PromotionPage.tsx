import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Form, Input, Popconfirm, Select, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { api, showSuccess } from '../api';
import type { Department, Employee } from '../types';
import { commonStatusText, employeeOptions, formatDate, tagList } from './pageUtils';

export default function PromotionPage() {
  const [items, setItems] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [list, employeeList, departmentList] = await Promise.all([
        api.get<never, any[]>('/promotion-candidates'),
        api.get<never, Employee[]>('/employees'),
        api.get<never, Department[]>('/departments'),
      ]);
      setItems(list);
      setEmployees(employeeList);
      setDepartments(departmentList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (values: any) => {
    await api.post('/promotion-candidates', values);
    showSuccess('晋升观察名单已新增');
    setOpen(false);
    form.resetFields();
    await load();
  };

  const archive = async (id: number) => {
    await api.patch(`/promotion-candidates/${id}/archive`);
    showSuccess('晋升观察已归档');
    await load();
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h1>晋升观察名单</h1></div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>加入观察</Button>
      </div>
      <Card className="panel-card">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 1120 }}
          pagination={{ showSizeChanger: true, pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          columns={[
            { title: '员工', dataIndex: ['employee', 'name'], width: 120 },
            { title: '部门', dataIndex: ['department', 'name'], width: 150 },
            { title: '状态', dataIndex: 'status', width: 110, render: (value) => <Tag color="green">{commonStatusText[value] || value}</Tag> },
            { title: '观察开始', dataIndex: 'observedSince', width: 130, render: formatDate },
            { title: '能力标签', dataIndex: 'capabilityTags', width: 220, render: tagList },
            { title: '观察原因', dataIndex: 'observationReason', ellipsis: true },
            {
              title: '操作',
              fixed: 'right',
              width: 120,
              render: (_, record) => (
                record.status !== 'ARCHIVED' ? (
                  <Popconfirm title="确认归档该观察记录？" onConfirm={() => archive(record.id)} okText="归档" cancelText="取消">
                    <Button size="small">归档</Button>
                  </Popconfirm>
                ) : '-'
              ),
            },
          ]}
        />
      </Card>
      <Drawer title="加入晋升观察" open={open} width={540} onClose={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={submit} initialValues={{ status: 'OBSERVING', observedSince: new Date().toISOString().slice(0, 10) }}>
          <Form.Item label="员工" name="employeeId" rules={[{ required: true, message: '请选择员工' }]}>
            <Select showSearch placeholder="请选择员工" options={employeeOptions(employees)} optionFilterProp="label" />
          </Form.Item>
          <Form.Item label="部门" name="departmentId" rules={[{ required: true, message: '请选择部门' }]}>
            <Select placeholder="请选择部门" options={departments.map((item) => ({ label: item.name, value: item.id }))} />
          </Form.Item>
          <Form.Item label="观察开始日期" name="observedSince" rules={[{ required: true, message: '请输入观察开始日期' }]}>
            <Input placeholder="2026-05-01" />
          </Form.Item>
          <Form.Item label="能力标签" name="capabilityTagsText">
            <Input placeholder="例如：团队影响力，关键项目交付" />
          </Form.Item>
          <Form.Item label="观察原因" name="observationReason" rules={[{ required: true, message: '请输入观察原因' }]}>
            <Input.TextArea rows={4} placeholder="请输入进入观察名单的业务理由" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>保存</Button>
        </Form>
      </Drawer>
    </div>
  );
}

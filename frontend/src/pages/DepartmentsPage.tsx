import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Form, Input, Popconfirm, Space, Table } from 'antd';
import { useEffect, useState } from 'react';
import { api, showSuccess } from '../api';
import type { Department } from '../types';

export default function DepartmentsPage() {
  const [items, setItems] = useState<Department[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      setItems(await api.get<never, Department[]>('/departments'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (values: Department) => {
    if (editing) {
      await api.patch(`/departments/${editing.id}`, values);
      showSuccess('部门已更新');
    } else {
      await api.post('/departments', values);
      showSuccess('部门已创建');
    }
    setOpen(false);
    await load();
  };

  const remove = async (id: number) => {
    await api.delete(`/departments/${id}`);
    showSuccess('部门已删除');
    await load();
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h1>组织部门管理</h1></div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}>
          新建部门
        </Button>
      </div>
      <Card className="panel-card">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 760 }}
          pagination={{ showSizeChanger: true, pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          columns={[
            { title: '部门名称', dataIndex: 'name', width: 180 },
            { title: '部门编码', dataIndex: 'code', width: 130 },
            { title: '负责人', dataIndex: ['manager', 'name'], width: 140, render: (value) => value || '-' },
            { title: '员工数', dataIndex: ['_count', 'employees'], width: 110 },
            { title: '说明', dataIndex: 'description', ellipsis: true },
            {
              title: '操作',
              fixed: 'right',
              width: 170,
              render: (_, record) => (
                <Space>
                  <Button size="small" onClick={() => { setEditing(record); form.setFieldsValue(record); setOpen(true); }}>编辑</Button>
                  <Popconfirm title="确认删除该部门？" onConfirm={() => remove(record.id)} okText="删除" cancelText="取消">
                    <Button size="small" danger>删除</Button>
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </Card>
      <Drawer title={editing ? '编辑部门' : '新建部门'} open={open} width={460} onClose={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item label="部门名称" name="name" rules={[{ required: true, message: '请输入部门名称' }]}>
            <Input placeholder="例如：产品研发中心" />
          </Form.Item>
          <Form.Item label="部门编码" name="code">
            <Input placeholder="例如：RND" />
          </Form.Item>
          <Form.Item label="部门说明" name="description">
            <Input.TextArea rows={4} placeholder="请输入部门职责或管理范围" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>保存</Button>
        </Form>
      </Drawer>
    </div>
  );
}


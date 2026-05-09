import { Card, Table } from 'antd';
import { useEffect, useState } from 'react';
import { api } from '../api';
import { formatDateTime } from './pageUtils';

export default function AuditPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        setItems(await api.get<never, any[]>('/audit-logs'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="page-stack">
      <div className="page-heading"><div><h1>审计日志</h1></div></div>
      <Card className="panel-card">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 920 }}
          pagination={{ showSizeChanger: true, pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          columns={[
            { title: '对象', dataIndex: 'entityType', width: 120 },
            { title: '动作', dataIndex: 'action', width: 110 },
            { title: '说明', dataIndex: 'message', ellipsis: true },
            { title: '操作人', dataIndex: ['actor', 'name'], width: 120, render: (value) => value || '系统' },
            { title: '时间', dataIndex: 'createdAt', width: 170, render: formatDateTime },
          ]}
        />
      </Card>
    </div>
  );
}


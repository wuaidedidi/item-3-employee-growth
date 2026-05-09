import { BarChartOutlined, BookOutlined, CrownOutlined, TeamOutlined } from '@ant-design/icons';
import { Card, Col, Empty, Progress, Row, Skeleton, Statistic, Table, Tag, Timeline } from 'antd';
import { useEffect, useState } from 'react';
import { api } from '../api';
import type { DashboardData } from '../types';
import { growthStatusText, formatDateTime } from './pageUtils';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setData(await api.get<never, DashboardData>('/dashboard/overview'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Skeleton active paragraph={{ rows: 8 }} />;
  if (!data) return <Empty description="暂无看板数据" />;

  const cards = [
    { title: '员工总数', value: data.summary.totalEmployees, icon: <TeamOutlined />, suffix: '人' },
    { title: '待评绩效', value: data.summary.pendingReviews, icon: <BarChartOutlined />, suffix: '项' },
    { title: '培训完成率', value: data.summary.trainingCompletionRate, icon: <BookOutlined />, suffix: '%' },
    { title: '晋升观察', value: data.summary.observing, icon: <CrownOutlined />, suffix: '人' },
  ];

  return (
    <div className="page-stack">
      <div className="page-heading compact">
        <div>
          <h1>统计看板</h1>
          <p>围绕员工成长档案、绩效周期、培训成果和晋升观察的实时经营视图。</p>
        </div>
      </div>
      <Row gutter={[16, 16]}>
        {cards.map((card) => (
          <Col xs={24} sm={12} lg={6} key={card.title}>
            <Card className="metric-card">
              <div className="metric-icon">{card.icon}</div>
              <Statistic title={card.title} value={card.value} suffix={card.suffix} />
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <Card title="部门绩效均值" className="panel-card">
            <div className="department-score-list">
              {data.departmentPerformance.map((item) => (
                <div className="score-row" key={item.departmentId}>
                  <span>{item.departmentName}</span>
                  <Progress percent={Math.min(100, Math.round(item.score))} strokeColor="#176b57" />
                  <strong>{item.score || '-'}</strong>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} xl={9}>
          <Card title="近期操作" className="panel-card">
            <Timeline
              items={data.recentActivities.map((item) => ({
                color: 'green',
                children: (
                  <div className="timeline-item">
                    <strong>{item.message}</strong>
                    <span>{item.actorName} · {formatDateTime(item.createdAt)}</span>
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>
      </Row>
      <Card title="重点成长档案" className="panel-card">
        <Table
          rowKey="id"
          dataSource={data.focusEmployees}
          pagination={false}
          scroll={{ x: 860 }}
          columns={[
            { title: '员工', dataIndex: 'name', width: 120 },
            { title: '工号', dataIndex: 'employeeNo', width: 120 },
            { title: '部门', dataIndex: 'departmentName', width: 140 },
            { title: '岗位', dataIndex: 'position', width: 180 },
            {
              title: '成长计划',
              dataIndex: 'growthPlanStatus',
              width: 130,
              render: (value) => <Tag color="green">{growthStatusText[value] || value}</Tag>,
            },
            { title: '绩效参考', dataIndex: 'performanceSummary', ellipsis: true },
          ]}
        />
      </Card>
    </div>
  );
}

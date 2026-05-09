import dayjs from 'dayjs';
import { Tag } from 'antd';
import type { Employee, UserRole } from '../types';

export const growthStatusText: Record<string, string> = {
  PENDING_CONFIRMATION: '待主管确认',
  CONFIRMED: '待员工接收',
  RECEIVED: '执行中',
  ARCHIVED: '已归档',
};

export const commonStatusText: Record<string, string> = {
  PENDING: '待评',
  COMPLETED: '已完成',
  IN_PROGRESS: '进行中',
  OBSERVING: '观察中',
  APPROVED: '已通过',
  ARCHIVED: '已归档',
  NOT_STARTED: '未开始',
  POSITIVE: '正向反馈',
  IMPROVEMENT: '改进建议',
};

export const canManage = (role?: UserRole) =>
  role === 'SYSTEM_ADMIN' || role === 'HR_ADMIN' || role === 'DEPARTMENT_HEAD';

export const canHrManage = (role?: UserRole) => role === 'SYSTEM_ADMIN' || role === 'HR_ADMIN';

export const formatDate = (value?: string | null) => (value ? dayjs(value).format('YYYY-MM-DD') : '-');

export const formatDateTime = (value?: string | null) =>
  value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';

export const tagList = (value?: unknown) => {
  const list = Array.isArray(value) ? value : [];
  return (
    <div className="tag-line">
      {list.length === 0 ? (
        <span className="muted">待补充</span>
      ) : (
        list.map((item) => <Tag key={String(item)} color="green">{String(item)}</Tag>)
      )}
    </div>
  );
};

export const employeeOptions = (employees: Employee[]) =>
  employees.map((item) => ({
    label: `${item.name} · ${item.employeeNo}`,
    value: item.id,
  }));


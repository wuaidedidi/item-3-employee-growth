import axios from 'axios';
import { message } from 'antd';
import type { ApiResponse } from './types';

const recentMessages = new Set<string>();

export const showError = (content: string) => {
  if (!content || recentMessages.has(content)) return;
  recentMessages.add(content);
  message.error(content);
  window.setTimeout(() => recentMessages.delete(content), 2000);
};

export const showSuccess = (content: string) => {
  if (!content) return;
  message.success(content);
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 12000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hr_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResponse<unknown>;
    if (res && typeof res.code === 'number' && res.code !== 200) {
      showError(res.message || '操作失败');
      const error = new Error(res.message || '操作失败') as Error & { _isBusinessError?: boolean };
      error._isBusinessError = true;
      return Promise.reject(error);
    }
    return res?.data ?? response.data;
  },
  (error) => {
    if (error?._isBusinessError) {
      return Promise.reject(error);
    }
    const messageText =
      error.response?.data?.message ||
      (error.response?.status === 401
        ? '登录已过期，请重新登录'
        : error.response?.status >= 500
          ? '服务器错误，请稍后重试'
          : error.message === 'Network Error'
            ? '网络错误，请检查网络连接'
            : '操作失败');
    showError(messageText);
    if (error.response?.status === 401) {
      localStorage.removeItem('hr_access_token');
      localStorage.removeItem('hr_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);


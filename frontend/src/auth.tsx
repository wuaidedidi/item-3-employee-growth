import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from './api';
import type { CurrentUser } from './types';

type AuthContextValue = {
  user: CurrentUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: (user: CurrentUser | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(() => {
    const raw = localStorage.getItem('hr_user');
    return raw ? (JSON.parse(raw) as CurrentUser) : null;
  });
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token = localStorage.getItem('hr_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const next = await api.get<never, CurrentUser>('/auth/me');
      setUser(next);
      localStorage.setItem('hr_user', JSON.stringify(next));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (username: string, password: string) => {
        const result = await api.post<never, { accessToken: string; user: CurrentUser }>(
          '/auth/login',
          { username, password },
        );
        localStorage.setItem('hr_access_token', result.accessToken);
        localStorage.setItem('hr_user', JSON.stringify(result.user));
        setUser(result.user);
      },
      logout: () => {
        localStorage.removeItem('hr_access_token');
        localStorage.removeItem('hr_user');
        setUser(null);
      },
      refreshUser,
      setUser: (next) => {
        setUser(next);
        if (next) {
          localStorage.setItem('hr_user', JSON.stringify(next));
        }
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('AuthProvider 未初始化');
  }
  return value;
}

export function roleName(role?: string) {
  const names: Record<string, string> = {
    SYSTEM_ADMIN: '系统管理员',
    HR_ADMIN: 'HR 管理员',
    DEPARTMENT_HEAD: '部门主管',
    EMPLOYEE: '普通员工',
  };
  return role ? names[role] || role : '';
}


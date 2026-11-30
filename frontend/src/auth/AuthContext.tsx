import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '@/api';
import { ApiError } from '@/api/client';
import type { AuthUser, LoginRequest, RegisterPatientRequest } from '@/types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (data: LoginRequest) => Promise<AuthUser>;
  logout: () => Promise<void>;
  register: (data: RegisterPatientRequest) => Promise<AuthUser>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      await authApi.fetchCsrf();
      const me = await authApi.getCurrentUser();
      setUser(me);
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setUser(null);
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (data: LoginRequest) => {
    await authApi.fetchCsrf();
    const me = await authApi.login(data);
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const register = useCallback(async (data: RegisterPatientRequest) => {
    await authApi.fetchCsrf();
    const me = await authApi.registerPatient(data);
    setUser(me);
    return me;
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout, register, refresh }),
    [user, loading, login, logout, register, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return ctx;
}

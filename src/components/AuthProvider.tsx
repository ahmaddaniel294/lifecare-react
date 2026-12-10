'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { TOKEN_KEY, USER_KEY } from '@/lib/constants';
import type {
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  User,
} from '@/lib/types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  updateUser: (user: User | null) => void;
  refreshMe: () => Promise<User | null>;
  changePassword: (payload: ChangePasswordPayload) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed as User;
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUserState] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = window.localStorage.getItem(TOKEN_KEY);
      setTokenState(storedToken);
      setUserState(readStoredUser());
    } finally {
      setLoading(false);
    }
  }, []);

  const persistSession = useCallback((data: AuthResponse) => {
    const { token: newToken, ...profile } = data;
    window.localStorage.setItem(TOKEN_KEY, newToken);
    window.localStorage.setItem(USER_KEY, JSON.stringify(profile));
    setTokenState(newToken);
    setUserState(profile);
    return profile;
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const data = await api.post<AuthResponse>('/auth/login', payload);
      return persistSession(data);
    },
    [persistSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const data = await api.post<AuthResponse>('/auth/register', payload);
      return persistSession(data);
    },
    [persistSession],
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Logout lokal tetap dijalankan walaupun server sedang tidak tersedia.
    }
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    setTokenState(null);
    setUserState(null);
    router.push('/login');
  }, [router]);

  const updateUser = useCallback((nextUser: User | null) => {
    setUserState(nextUser);
    if (nextUser) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } else {
      window.localStorage.removeItem(USER_KEY);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const profile = await api.get<User>('/auth/me');
    updateUser(profile);
    return profile;
  }, [updateUser]);

  const changePassword = useCallback(async (payload: ChangePasswordPayload) => {
    await api.patch('/auth/password', payload);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
      updateUser,
      refreshMe,
      changePassword,
    }),
    [
      user,
      token,
      loading,
      login,
      register,
      logout,
      updateUser,
      refreshMe,
      changePassword,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
}

export default AuthProvider;

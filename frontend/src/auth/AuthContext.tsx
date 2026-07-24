import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import api from '../api/axios';

export type AuthUser = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  role: string | null;
  permissions: string[];
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  handleOAuthLogin: (token: string) => void;
  logout: () => void;
  hasPermission: (code: string) => boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_TOKEN = 'token';
const STORAGE_ROLE = 'role';
const STORAGE_PERMISSIONS = 'permissions';
const STORAGE_USER = 'user';

function loadStoredPermissions(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_PERMISSIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_USER);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_TOKEN));
  const [role, setRole] = useState<string | null>(() => localStorage.getItem(STORAGE_ROLE));
  const [permissions, setPermissions] = useState<string[]>(loadStoredPermissions);
  const [user, setUser] = useState<AuthUser | null>(loadStoredUser);
  const [loading, setLoading] = useState(!!localStorage.getItem(STORAGE_TOKEN));

  const clearAuth = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_ROLE);
    localStorage.removeItem(STORAGE_PERMISSIONS);
    localStorage.removeItem(STORAGE_USER);
    setToken(null);
    setRole(null);
    setPermissions([]);
    setUser(null);
  }, []);

  const persistAuth = useCallback((nextToken: string, nextRole: string, nextPermissions: string[], nextUser: AuthUser) => {
    localStorage.setItem(STORAGE_TOKEN, nextToken);
    localStorage.setItem(STORAGE_ROLE, nextRole);
    localStorage.setItem(STORAGE_PERMISSIONS, JSON.stringify(nextPermissions));
    localStorage.setItem(STORAGE_USER, JSON.stringify(nextUser));
    setToken(nextToken);
    setRole(nextRole);
    setPermissions(nextPermissions);
    setUser(nextUser);
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get('/auth/me');
        if (cancelled) return;
        const nextUser = data.user as AuthUser;
        const nextPermissions = (data.permissions as string[]) || [];
        const nextRole = (data.role as string) || nextUser.role;
        localStorage.setItem(STORAGE_ROLE, nextRole);
        localStorage.setItem(STORAGE_PERMISSIONS, JSON.stringify(nextPermissions));
        localStorage.setItem(STORAGE_USER, JSON.stringify(nextUser));
        setRole(nextRole);
        setPermissions(nextPermissions);
        setUser(nextUser);
      } catch {
        if (!cancelled) clearAuth();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, clearAuth]);

  useEffect(() => {
    const onUnauthorized = () => clearAuth();
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, [clearAuth]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    persistAuth(
      data.token,
      data.role,
      data.permissions || [],
      data.user as AuthUser,
    );
  }, [persistAuth]);

  const handleOAuthLogin = useCallback((newToken: string) => {
    // We just set the token. The useEffect will fetch user/role/permissions automatically.
    localStorage.setItem(STORAGE_TOKEN, newToken);
    setToken(newToken);
    setLoading(true); // trigger load
  }, []);

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const hasPermission = useCallback(
    (code: string) => {
      if (role === 'SuperAdmin') return true;
      return permissions.includes(code);
    },
    [permissions, role],
  );

  return (
    <AuthContext.Provider
      value={{ user, role, permissions, token, loading, login, handleOAuthLogin, logout, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

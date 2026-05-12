import { authService, setAuthToken } from '@/lib/api';
import { AuthUser } from '@/types';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  signup: (payload: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
  setUser: Dispatch<SetStateAction<AuthUser | null>>;
}

const userKey = 'plant.user';
const authContext = createContext<AuthContextValue | undefined>(undefined);

const getStoredUser = (): AuthUser | null => {
  const rawUser = localStorage.getItem(userKey);
  return rawUser ? (JSON.parse(rawUser) as AuthUser) : null;
};

const persistAuth = (token: string | null, user: AuthUser | null) => {
  setAuthToken(token);
  if (user) {
    localStorage.setItem(userKey, JSON.stringify(user));
  } else {
    localStorage.removeItem(userKey);
  }
};

const readToken = () => localStorage.getItem('plant.jwt');

const extractAuthPayload = (response: unknown) => {
  const data = response as {
    token?: string;
    accessToken?: string;
    access_token?: string;
    jwt?: string;
    user?: AuthUser;
    profile?: AuthUser;
    account?: AuthUser;
  };
  const extractedToken = data.access_token || data.accessToken || data.token || data.jwt || null;
  return {
    token: extractedToken,
    user: data.user || data.profile || data.account || null,
  };
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = readToken();
    const storedUser = getStoredUser();
    setToken(storedToken);
    setUser(storedUser);
    setLoading(false);
  }, []);

  const handleAuth = async (action: 'login' | 'signup', payload: { email: string; password: string; name?: string }) => {
    const response = action === 'login' ? await authService.login({ email: payload.email, password: payload.password }) : await authService.signup({ name: payload.name || '', email: payload.email, password: payload.password });
    const normalized = extractAuthPayload(response);
    const nextToken = normalized.token ?? token;
    const nextUser = normalized.user ?? {
      name: payload.name || user?.name || 'Plant Care User',
      email: payload.email,
    };

    setToken(nextToken);
    setUser(nextUser);
    persistAuth(nextToken, nextUser);
  };

  const login = async (payload: { email: string; password: string }) => handleAuth('login', payload);
  const signup = async (payload: { name: string; email: string; password: string }) => handleAuth('signup', payload);

  const logout = () => {
    setToken(null);
    setUser(null);
    persistAuth(null, null);
  };

  const value = useMemo(
    () => ({ user, token, loading, isAuthenticated: Boolean(token), login, signup, logout, setUser }),
    [user, token, loading],
  );

  return <authContext.Provider value={value}>{children}</authContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(authContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

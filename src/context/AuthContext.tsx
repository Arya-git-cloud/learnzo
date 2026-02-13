import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authApi } from '../api/client';

type AuthState = {
  token: string | null;
  role: string | null;
  hasLearner: boolean;
  ready: boolean;
};

const AuthContext = createContext<{
  auth: AuthState;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setHasLearner: (v: boolean) => void;
} | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    token: localStorage.getItem('learnzo_token'),
    role: localStorage.getItem('learnzo_role'),
    hasLearner: localStorage.getItem('learnzo_has_learner') === 'true',
    ready: false,
  });

  useEffect(() => {
    const t = localStorage.getItem('learnzo_token');
    const r = localStorage.getItem('learnzo_role');
    const h = localStorage.getItem('learnzo_has_learner');
    setAuth({
      token: t,
      role: r,
      hasLearner: h === 'true',
      ready: true,
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    localStorage.setItem('learnzo_token', res.access_token);
    localStorage.setItem('learnzo_role', res.role ?? 'student');
    localStorage.setItem('learnzo_has_learner', String(res.has_learner ?? false));
    setAuth({
      token: res.access_token,
      role: res.role ?? 'student',
      hasLearner: res.has_learner ?? false,
      ready: true,
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('learnzo_token');
    localStorage.removeItem('learnzo_role');
    localStorage.removeItem('learnzo_has_learner');
    setAuth({ token: null, role: null, hasLearner: false, ready: true });
  }, []);

  const setHasLearner = useCallback((v: boolean) => {
    localStorage.setItem('learnzo_has_learner', String(v));
    setAuth((prev) => ({ ...prev, hasLearner: v }));
  }, []);

  return (
    <AuthContext.Provider value={{ auth, login, logout, setHasLearner }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

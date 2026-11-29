import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import type { AuthUser } from '../types/auth';
import {
  ApiClientError,
  postGoogleLogin,
  postLogout,
  postRefreshSession,
} from '../services/api';

interface AuthContextValue {
  user: AuthUser | null;
  initializing: boolean;
  busy: boolean;
  error: string | null;
  clearError: () => void;
  loginWithGoogle: (credential: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const GOOGLE_CLIENT_ID =
  (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || '';

const AuthStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    postRefreshSession()
      .then((session) => {
        if (active) setUser(session.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setInitializing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const loginWithGoogle = useCallback(async (credential: string) => {
    setBusy(true);
    setError(null);
    try {
      const session = await postGoogleLogin(credential);
      setUser(session.user);
      return session.user;
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Đăng nhập Google thất bại. Kiểm tra backend (port 4000) và thử lại.';
      setError(msg);
      throw err;
    } finally {
      setBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setBusy(true);
    try {
      await postLogout();
      setUser(null);
    } finally {
      setBusy(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        busy,
        error,
        clearError,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
    <AuthStateProvider>{children}</AuthStateProvider>
  </GoogleOAuthProvider>
);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { adminApi, getToken, setToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let active = true;

    if (!getToken()) {
      setStatus('anonymous');
      return undefined;
    }

    adminApi
      .me()
      .then((response) => {
        if (!active) return;
        setAdmin(response.admin);
        setStatus('authenticated');
      })
      .catch(() => {
        if (!active) return;
        setToken(null);
        setStatus('anonymous');
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await adminApi.login({ email, password });
    setToken(response.token);
    setAdmin(response.admin);
    setStatus('authenticated');
    return response.admin;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
    setStatus('anonymous');
  }, []);

  const value = useMemo(
    () => ({ admin, status, isAuthenticated: status === 'authenticated', login, logout }),
    [admin, status, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}

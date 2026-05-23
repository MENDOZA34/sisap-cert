import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearToken, getToken, setToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const sessionUser = await api.me();
        setUser(sessionUser);
      } catch {
        clearToken();
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, []);

  async function login(credentials) {
    const data = await api.login(credentials);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    clearToken();
    sessionStorage.removeItem('sisap_token');
    sessionStorage.removeItem('sisap_user');
    localStorage.removeItem('sisap_user');
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, login, logout, isAuthenticated: Boolean(user) }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

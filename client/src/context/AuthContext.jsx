import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [tokenExpiresAt, setTokenExpiresAt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get('/api/auth/me')
      .then(({ data }) => {
        if (active) {
          setUser(data.user);
          setTokenExpiresAt(data.tokenExpiresAt);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setTokenExpiresAt(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    user,
    tokenExpiresAt,
    loading,
    async login(credentials) {
      const { data } = await api.post('/api/auth/login', credentials);
      setUser(data.user);
      setTokenExpiresAt(data.tokenExpiresAt);
      return data.user;
    },
    async register(details) {
      return api.post('/api/auth/register', details);
    },
    updateUser(updatedUser) {
      setUser(updatedUser);
    },
    async changePassword(passwords) {
      const { data } = await api.put('/api/auth/password', passwords);
      setTokenExpiresAt(data.tokenExpiresAt);
      return data;
    },
    async logout() {
      try {
        await api.post('/api/auth/logout');
      } finally {
        setUser(null);
        setTokenExpiresAt(null);
      }
    },
  }), [user, tokenExpiresAt, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}

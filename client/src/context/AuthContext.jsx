import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { crmApi } from '../api/crmApi';
import { TOKEN_STORAGE_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const hasToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
    if (!hasToken) {
      // Still attempt cookie-based session check only inside /CRM routes
      if (!window.location.pathname.startsWith('/CRM')) {
        setLoading(false);
        return;
      }
    }
    try {
      const res = await crmApi.getMe();
      setUser(res.user);
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
    const handleUnauth = () => {
      setUser(null);
      setLoading(false);
    };
    window.addEventListener('kmc:unauthorized', handleUnauth);
    return () => window.removeEventListener('kmc:unauthorized', handleUnauth);
  }, [refreshSession]);

  const login = async (credentials) => {
    const res = await crmApi.login(credentials);
    if (res.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    }
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await crmApi.logout();
    } catch {
      // ignore logout network errors
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        isManagerOrAdmin: user?.role === 'ADMIN' || user?.role === 'MANAGER',
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

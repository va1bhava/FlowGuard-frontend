import { createContext, useState, useCallback, useEffect } from 'react';
import api, { setAccessToken, clearAccessToken } from '../api/axios';

export const AuthContext = createContext(null);

const parseJwt = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const isAuthenticated = !!user;

  // Restore session silently on load
  const restoreSession = useCallback(async () => {
    try {
      const res = await api.post('/api/tenants/auth/refresh', {});
      const { accessToken, tenantId, email: userEmail, name, plan } = res.data;
      
      setAccessToken(accessToken);
      
      // Try to get info from response, fallback to JWT payload
      const payload = parseJwt(accessToken) || {};
      setUser({
        tenantId: tenantId || payload.tenantId || payload.id || '',
        email: userEmail || payload.sub || payload.email || '',
        name: name || payload.name || '',
        plan: plan || payload.plan || 'free',
      });
    } catch (err) {
      // No active session
      setUser(null);
      clearAccessToken();
    } finally {
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    restoreSession();

    // Listen for auth expiration events from axios interceptor
    const handleSessionExpired = () => {
      setUser(null);
      clearAccessToken();
    };
    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
  }, [restoreSession]);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/api/tenants/auth/login', { email, password });
      const { accessToken, tenantId, email: userEmail, name, plan } = res.data;
      
      setAccessToken(accessToken);
      setUser({ 
        tenantId: tenantId, 
        email: userEmail || email, 
        name: name || '', 
        plan: plan || 'free' 
      });
      return res.data;
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/api/tenants/signup', data);
      return res.data; // contains apiKey, tenantId, etc.
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/api/tenants/auth/logout', {});
    } catch {
      // Ignore logout errors
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    signup,
    logout,
  };

  if (!isInitialized) {
    return (
      <div className="auth-page" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div className="spinner-container">
          <div className="spinner spinner-lg"></div>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

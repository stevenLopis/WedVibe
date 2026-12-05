import { createContext, useCallback, useEffect, useState } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [membership, setMembership] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);
  const [backendOffline, setBackendOffline] = useState(false);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('wedvibe_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      setMembership(data.membership);
      setUnreadNotifications(data.unreadNotifications || 0);
      setBackendOffline(false);
    } catch (err) {
      if (!err.response) {
        setBackendOffline(true);
      } else if (err.response.status === 401 || err.response.status === 403) {
        localStorage.removeItem('wedvibe_token');
        setUser(null);
        setProfile(null);
        setMembership(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const applyAuthData = (data) => {
    if (data.token) {
      localStorage.setItem('wedvibe_token', data.token);
    }
    setUser(data.user);
    setProfile(data.profile || null);
    setMembership(data.membership || null);
    setBackendOffline(false);
  };

  const register = async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    applyAuthData(data);
    return data;
  };

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    applyAuthData(data);
    await fetchMe();
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('wedvibe_token');
      setUser(null);
      setProfile(null);
      setMembership(null);
      setUnreadNotifications(0);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        membership,
        unreadNotifications,
        setUnreadNotifications,
        loading,
        backendOffline,
        setUser,
        setProfile,
        refreshAuth: fetchMe,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

import React, { createContext, useState, useEffect, useContext, useMemo, useCallback } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://storyhug.onrender.com';
const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const readCachedUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  // Optimistically hydrate cached user so pages render instantly instead of waiting on /profile
  const [user, setUser] = useState(() => (localStorage.getItem('token') ? readCachedUser() : null));
  const [loading, setLoading] = useState(() => {
    const storedToken = localStorage.getItem('token');
    return Boolean(storedToken && !readCachedUser());
  });
  const [error, setError] = useState(null);

  // Memoize Axios instance so it stays referentially stable across renders
  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: `${API_URL}/api`,
      timeout: 15000
    });

    instance.interceptors.request.use(
      (config) => {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
          config.headers.Authorization = `Bearer ${storedToken}`;
        }
        return config;
      },
      (err) => Promise.reject(err)
    );

    return instance;
  }, []);

  // Revalidate user profile in background without blocking initial paint
  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      if (!token) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const res = await api.get('/profile');
        if (active) {
          setUser(res.data);
          try {
            localStorage.setItem('user', JSON.stringify(res.data));
          } catch {
            // ignore storage quota errors
          }
        }
      } catch (err) {
        console.error('Failed to load user profile', err);
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          if (active) {
            setToken('');
            setUser(null);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadUser();
    return () => {
      active = false;
    };
  }, [token, api]);

  // Register
  const registerUser = useCallback(async (userData) => {
    setError(null);
    try {
      const res = await api.post('/register', userData);
      const { token: userToken, ...userInfo } = res.data;

      localStorage.setItem('token', userToken);
      try {
        localStorage.setItem('user', JSON.stringify(userInfo));
      } catch {
        // ignore storage quota errors
      }
      setToken(userToken);
      setUser(userInfo);
      return userInfo;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed. Try again.';
      setError(errMsg);
      throw new Error(errMsg);
    }
  }, [api]);

  // Login (user or admin)
  const loginUser = useCallback(async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/login', { email, password });
      const { token: userToken, ...userInfo } = res.data;

      localStorage.setItem('token', userToken);
      try {
        localStorage.setItem('user', JSON.stringify(userInfo));
      } catch {
        // ignore storage quota errors
      }
      setToken(userToken);
      setUser(userInfo);
      return userInfo;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed. Invalid credentials.';
      setError(errMsg);
      throw new Error(errMsg);
    }
  }, [api]);

  // Logout
  const logoutUser = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setError(null);
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    loading,
    error,
    api,
    register: registerUser,
    login: loginUser,
    logout: logoutUser,
    isAdmin: user?.role === 'admin'
  }), [user, token, loading, error, api, registerUser, loginUser, logoutUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

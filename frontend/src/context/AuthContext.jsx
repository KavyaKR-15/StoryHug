import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://storyhug.onrender.com';
const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Configure Axios Instance
  const api = axios.create({
    baseURL: `${API_URL}/api`
  });

  // Attach token to requests
  api.interceptors.request.use(
    (config) => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        config.headers.Authorization = `Bearer ${storedToken}`;
      }
      return config;
    },
    (err) => {
      return Promise.reject(err);
    }
  );

  // On mount, load user profile if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const res = await api.get('/profile');
          setUser(res.data);
        } catch (err) {
          console.error('Failed to load user profile', err);
          // Token expired or invalid
          localStorage.removeItem('token');
          setToken('');
          setUser(null);
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token]);

  // Register
  const registerUser = async (userData) => {
    setError(null);
    try {
      const res = await api.post('/register', userData);
      const { token: userToken, ...userInfo } = res.data;
      
      localStorage.setItem('token', userToken);
      setToken(userToken);
      setUser(userInfo);
      return userInfo;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed. Try again.';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  // Login (user or admin)
  const loginUser = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/login', { email, password });
      const { token: userToken, ...userInfo } = res.data;

      localStorage.setItem('token', userToken);
      setToken(userToken);
      setUser(userInfo);
      return userInfo;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed. Invalid credentials.';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  // Logout
  const logoutUser = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setError(null);
  };

  const value = {
    user,
    token,
    loading,
    error,
    api,
    register: registerUser,
    login: loginUser,
    logout: logoutUser,
    isAdmin: user?.role === 'admin'
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

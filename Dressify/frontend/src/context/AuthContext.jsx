import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';
import { useToast } from '../components/ToastProvider';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('dressify_token') || null);
  const [loading, setLoading] = useState(true);
  const addToast = useToast();

  useEffect(() => {
    if (token) {
      localStorage.setItem('dressify_token', token);
      // In a real app we might fetch user details using the token here
      // For this simple implementation, we'll just set it
      setUser({ authenticated: true });
    } else {
      localStorage.removeItem('dressify_token');
      setUser(null);
    }
    setLoading(false);
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await api.post('/login', { email, password });
      setToken(response.data.token);
      setUser(response.data.user);
      addToast('Logged in successfully', 'success');
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Login failed';
      addToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    }
  };

  const register = async (email, password) => {
    try {
      const response = await api.post('/register', { email, password });
      setToken(response.data.token);
      setUser(response.data.user);
      addToast('Registered successfully', 'success');
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Registration failed';
      addToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    addToast('Logged out', 'success');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';
import { useToast } from '../components/ToastProvider';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

function decodeTokenUser(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    return { id: payload.id, email: payload.email, authenticated: true };
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('dressify_token') || null);
  const [loading, setLoading] = useState(true);
  const addToast = useToast();

  useEffect(() => {
    if (token) {
      const decoded = decodeTokenUser(token);
      if (decoded) {
        localStorage.setItem('dressify_token', token);
        setUser(decoded);
      } else {
        localStorage.removeItem('dressify_token');
        setToken(null);
        setUser(null);
      }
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

  const requestPasswordReset = async (email) => {
    try {
      const response = await api.post('/forgot-password', { email });
      addToast(response.data.message || 'Verification code generated', 'success');
      return { success: true, data: response.data };
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to generate reset code';
      addToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    }
  };

  const resetPassword = async (email, code, newPassword) => {
    try {
      const response = await api.post('/reset-password', { email, code, newPassword });
      addToast(response.data.message || 'Password reset successfully', 'success');
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Password reset failed';
      addToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, requestPasswordReset, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

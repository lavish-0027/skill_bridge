import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('skillbridge_token') || null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const BASE_URL = import.meta.env.VITE_API_URL || '/api';
  const API_URL = `${BASE_URL}/auth`;

  // Check and restore user session from localStorage on initial load
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('skillbridge_token');
      const savedUser = localStorage.getItem('skillbridge_user');

      if (savedToken && savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          setUser(parsed);
          setToken(savedToken);

          // Refresh live profile in background to keep data 100% synchronized
          fetch(`${API_URL}/me`, {
            headers: { Authorization: `Bearer ${savedToken}` },
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
              if (data?.user) {
                setUser(data.user);
                localStorage.setItem('skillbridge_user', JSON.stringify(data.user));
              }
            })
            .catch((e) => console.warn('Could not sync user profile:', e));
        } catch (err) {
          console.error('Failed to parse saved user:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Update user profile in context and localStorage
  const updateUser = (updatedUser) => {
    if (!updatedUser) return;
    setUser(updatedUser);
    localStorage.setItem('skillbridge_user', JSON.stringify(updatedUser));
  };

  // Safely parse JSON payloads from auth endpoints to prevent raw "Unexpected end of JSON input" errors
  const parseAuthResponse = async (response) => {
    const text = await response.text();
    if (!text) {
      throw new Error('Backend server is unreachable. Please ensure the backend service is running.');
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new Error('Server returned an invalid response. Please check that the backend API is running properly.');
    }
  };

  // Register action
  const register = async (userData) => {
    setLoading(true);
    setAuthError(null);
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      const data = await parseAuthResponse(response);

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Save session
      localStorage.setItem('skillbridge_token', data.token);
      localStorage.setItem('skillbridge_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setLoading(false);
      return { success: true };
    } catch (err) {
      setAuthError(err.message);
      setLoading(false);
      return { success: false, message: err.message };
    }
  };

  // Login action
  const login = async (email, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await parseAuthResponse(response);

      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password');
      }

      // Save session
      localStorage.setItem('skillbridge_token', data.token);
      localStorage.setItem('skillbridge_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setLoading(false);
      return { success: true, role: data.user.role };
    } catch (err) {
      setAuthError(err.message);
      setLoading(false);
      return { success: false, message: err.message };
    }
  };

  // Request OTP code sent to email
  const sendOtp = async (email) => {
    try {
      const response = await fetch(`${API_URL}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await parseAuthResponse(response);
      if (!response.ok) {
        throw new Error(data.message || 'Failed to send verification code.');
      }
      return { success: true, message: data.message, demoOtp: data.demoOtp };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  // Verify OTP and authenticate user without password
  const loginWithOtp = async (email, otp) => {
    setLoading(true);
    setAuthError(null);
    try {
      const response = await fetch(`${API_URL}/verify-otp-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      const data = await parseAuthResponse(response);

      if (!response.ok) {
        throw new Error(data.message || 'Invalid or expired OTP code.');
      }

      localStorage.setItem('skillbridge_token', data.token);
      localStorage.setItem('skillbridge_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setLoading(false);
      return { success: true, role: data.user.role };
    } catch (err) {
      setAuthError(err.message);
      setLoading(false);
      return { success: false, message: err.message };
    }
  };

  // Logout action
  const logout = () => {
    localStorage.removeItem('skillbridge_token');
    localStorage.removeItem('skillbridge_user');
    setToken(null);
    setUser(null);
    setAuthError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authError,
        isAuthenticated: !!token,
        login,
        loginWithOtp,
        sendOtp,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

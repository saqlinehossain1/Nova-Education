import React, { createContext, useState, useEffect } from 'react';
import { API_BASE_URL } from '../apiConfig';

export const AuthContext = createContext();

const API_URL = API_BASE_URL;
const MAX_SESSION_AGE_MS = 24 * 60 * 60 * 1000; // 24 Hours Session Limit

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    const loginTime = localStorage.getItem('login_time');
    if (loginTime && (Date.now() - Number(loginTime) > MAX_SESSION_AGE_MS)) {
      sessionStorage.removeItem('token');
      localStorage.removeItem('token');
      localStorage.removeItem('login_time');
      return null;
    }
    return sessionStorage.getItem('token') || localStorage.getItem('token');
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const logout = () => {
    sessionStorage.removeItem('token');
    localStorage.removeItem('token');
    localStorage.removeItem('login_time');
    setToken(null);
    setUser(null);
  };

  const parseSafeJson = async (response, fallbackMsg) => {
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    // Non-JSON response usually means wrong URL or server is down
    const bodyText = await response.text().catch(() => '');
    const hint = response.status === 404
      ? `API route not found (404). Server returned HTML instead of JSON. URL: ${response.url}`
      : `Server error (${response.status}): ${bodyText.substring(0, 100)}`;
    throw new Error(hint);
  };

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      // Check client-side session age limit
      const loginTime = localStorage.getItem('login_time');
      if (loginTime && (Date.now() - Number(loginTime) > MAX_SESSION_AGE_MS)) {
        logout();
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await parseSafeJson(response, 'User verification failed');
          setUser(data);
        } else {
          // Token expired (401) or invalid
          logout();
        }
      } catch (err) {
        console.error('Error fetching current user:', err);
        setError('Connection to server failed.');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await parseSafeJson(response, 'Login failed');

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      const now = Date.now().toString();
      sessionStorage.setItem('token', data.token);
      localStorage.setItem('token', data.token);
      localStorage.setItem('login_time', now);
      setToken(data.token);
      setUser(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await parseSafeJson(response, 'Registration failed');

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      const now = Date.now().toString();
      sessionStorage.setItem('token', data.token);
      localStorage.setItem('token', data.token);
      localStorage.setItem('login_time', now);
      setToken(data.token);
      setUser(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await parseSafeJson(response, 'Refresh failed');
        setUser(data);
      } else {
        logout();
      }
    } catch (err) {
      console.error('Error refreshing user details:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Validate session on startup
  useEffect(() => {
    const checkSession = async () => {
      const storedUser = sessionStorage.getItem('agro_user');
      if (!storedUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      
      try {
        const res = await api.get('/auth/current-user');
        if (res.data?.user) {
          setUser(res.data.user);
          sessionStorage.setItem('agro_user', JSON.stringify(res.data.user));
        } else {
          setUser(null);
          sessionStorage.removeItem('agro_user');
        }
      } catch (err) {
        // Session invalid or expired
        setUser(null);
        sessionStorage.removeItem('agro_user');
      } finally {
        setLoading(false);
      }
    };
    
    checkSession();
  }, []);

  // Login handler
  const login = async (username, password) => {
    try {
      const res = await api.post('/auth/login', { username, password });
      const { user: userData } = res.data;
      
      sessionStorage.setItem('agro_user', JSON.stringify(userData));
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      let errMsg = 'Login failed. Please check credentials.';
      if (!err.response) {
        errMsg = 'Could not connect to the backend server. Please verify that the Flask backend is running on port 5000.';
      } else if (err.response.data?.message) {
        errMsg = err.response.data.message;
      }
      return { success: false, error: errMsg };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout API call failed:', err);
    } finally {
      sessionStorage.removeItem('agro_user');
      setUser(null);
    }
  };

  const isAdmin = () => {
    return user?.role === 'Admin';
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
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

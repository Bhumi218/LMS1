import { createContext, useEffect, useState } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

const getErrorDetail = (error, fallback) => {
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }

  if (error.code === 'ERR_NETWORK') {
    return error.friendlyMessage || 'Backend is not running. Start it with: npm run backend';
  }

  return error.friendlyMessage || fallback;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('lms_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setAuthReady(true);
  }, []);

  const saveUser = (nextUser) => {
    setUser(nextUser);
    localStorage.setItem('lms_user', JSON.stringify(nextUser));
  };

  const login = async ({ email, password }) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      saveUser({ name: response.data.name, email: response.data.email, token: response.data.token });
      return { success: true };
    } catch (error) {
      return { success: false, detail: getErrorDetail(error, 'Login failed') };
    }
  };

  const signup = async ({ name, email, password }) => {
    try {
      const response = await api.post('/auth/signup', { name, email, password });
      saveUser({ name: response.data.name, email: response.data.email, token: response.data.token });
      return { success: true };
    } catch (error) {
      return { success: false, detail: getErrorDetail(error, 'Signup failed') };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('lms_user');
  };

  return (
    <AuthContext.Provider value={{ user, authReady, login, logout, signup }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;

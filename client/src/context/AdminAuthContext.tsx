import React, { createContext, useContext, useState, useEffect } from 'react';
import adminApi, { adminApiService } from '../services/adminApi';

interface AdminAuthContextType {
  token: string | null;
  login: (password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('adminToken');
    if (saved) {
      setToken(saved);
      adminApi.defaults.headers.common['Authorization'] = `Bearer ${saved}`;
    }
  }, []);

  const login = async (password: string) => {
    const response = await adminApiService.login(password);
    const newToken = response.data.token;
    localStorage.setItem('adminToken', newToken);
    adminApi.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    delete adminApi.defaults.headers.common['Authorization'];
    setToken(null);
  };

  return (
    <AdminAuthContext.Provider value={{ token, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return context;
}; 
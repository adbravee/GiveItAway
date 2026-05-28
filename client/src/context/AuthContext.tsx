import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { auth } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  privateKey: string | null;
  loading: boolean;
  login: (token: string, user: User, privateKey?: string) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [privateKey, setPrivateKey] = useState<string | null>(localStorage.getItem('privateKey'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const response = await auth.getProfile();
          setUser(response.data);
        } catch (error) {
          console.error('Failed to get user profile:', error);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = (newToken: string, newUser: User, newPrivateKey?: string) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
    
    if (newPrivateKey) {
      localStorage.setItem('privateKey', newPrivateKey);
      setPrivateKey(newPrivateKey);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('privateKey');
    setToken(null);
    setPrivateKey(null);
    setUser(null);
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        privateKey,
        loading,
        login,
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
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext; 
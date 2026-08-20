import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User } from '../types';
import {
  getCurrentUser,
  loginUser,
  registerUser,
  logoutUser,
  updateUserProfile,
  getAuthToken,
  setAuthToken,
} from '../services/api';

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  loading: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  switchUser: (email: string, password?: string) => Promise<void>;
  updateProfileName: (name: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize and verify auth state on mount
  const checkAuthState = useCallback(async () => {
    setLoading(true);
    const storedToken = getAuthToken();
    setToken(storedToken);

    if (storedToken) {
      try {
        const response = await getCurrentUser();
        if (response.success && response.user) {
          setUser(response.user);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Authentication token verification failed:', err);
        logoutUser();
        setUser(null);
        setToken(null);
      }
    }

    // Unauthenticated state by default
    setUser(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    checkAuthState();
  }, [checkAuthState]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await loginUser(email, password);
      if (res.user && res.token) {
        setUser(res.user);
        setToken(res.token);
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const res = await registerUser(name, email, password);
      if (res.user && res.token) {
        setUser(res.user);
        setToken(res.token);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    logoutUser();
    setUser(null);
    setToken(null);
  };

  const switchUser = async (email: string, password = 'password123') => {
    await login(email, password);
  };

  const updateProfileName = async (name: string) => {
    const res = await updateUserProfile(name);
    if (res.success && res.user) {
      setUser((prev) => (prev ? { ...prev, ...res.user } : res.user));
    }
  };

  const refreshUser = async () => {
    try {
      const res = await getCurrentUser();
      if (res.success && res.user) {
        setUser(res.user);
      }
    } catch (err) {
      console.warn('Failed to refresh user:', err);
    }
  };

  const updateUser = (updatedUser: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updatedUser } : null));
  };

  const isAuthenticated = Boolean(user && token);
  const isSuperAdmin = Boolean(user && user.role === 'super_admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isSuperAdmin,
        loading,
        isLoading: loading,
        login,
        register,
        logout,
        switchUser,
        updateProfileName,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

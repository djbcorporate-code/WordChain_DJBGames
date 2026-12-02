import { AuthenticatedUser, LoginInput, RegisterInput, VerifyEmailInput } from '@wordchain/shared';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { socketService } from '../services/socket.js';

interface AuthContextType {
  user: AuthenticatedUser | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  register: (input: RegisterInput) => Promise<{ verificationToken?: string }>;
  logout: () => Promise<void>;
  verifyEmail: (input: VerifyEmailInput) => Promise<void>;
  updateUsername: (username: string) => Promise<AuthenticatedUser>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    try {
      const { user: fetchedUser } = await api.auth.getMe();
      setUser(fetchedUser);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (input: LoginInput) => {
    socketService.disconnect();
    const res = await api.auth.login(input);
    setUser(res.user);
  };

  const loginAsGuest = async () => {
    socketService.disconnect();
    const res = await api.auth.guestLogin();
    setUser(res.user);
  };

  const register = async (input: RegisterInput) => {
    socketService.disconnect();
    const res = await api.auth.register(input);
    setUser(res.user);
    return { verificationToken: res.verificationToken };
  };

  const logout = async () => {
    socketService.disconnect();
    await api.auth.logout();
    setUser(null);
  };

  const verifyEmail = async (input: VerifyEmailInput) => {
    await api.auth.verifyEmail(input);
    await refreshUser();
  };

  const updateUsername = async (username: string) => {
    const res = await api.profile.updateUsername(username);
    setUser(res.user);
    return res.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        loginAsGuest,
        register,
        logout,
        verifyEmail,
        updateUsername,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

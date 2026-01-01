import React, { createContext, useContext, useState, useCallback } from 'react';
import { AuthState, User } from '@/types';

// Hardcoded credentials for demo
const DEMO_USERS: Record<string, { password: string; user: User }> = {
  admin: {
    password: 'admin123',
    user: {
      id: 'admin-001',
      username: 'admin',
      email: 'admin@tenderflow.com',
      role: 'admin',
      name: 'System Administrator',
    },
  },
  user: {
    password: 'user123',
    user: {
      id: 'user-001',
      username: 'user',
      email: 'user@company.com',
      role: 'user',
      name: 'John Smith',
    },
  },
  bidder: {
    password: 'bidder123',
    user: {
      id: 'user-002',
      username: 'bidder',
      email: 'bidder@contractor.com',
      role: 'user',
      name: 'Sarah Johnson',
    },
  },
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = useCallback(async (username: string, password: string) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const credentials = DEMO_USERS[username.toLowerCase()];
    
    if (!credentials) {
      return { success: false, message: 'User not found' };
    }
    
    if (credentials.password !== password) {
      return { success: false, message: 'Invalid password' };
    }

    setUser(credentials.user);
    setIsAuthenticated(true);
    return { success: true, message: 'Login successful' };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

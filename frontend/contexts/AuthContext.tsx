'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import type { User, LoginResponse } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Claves para localStorage
const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Cargar autenticación desde localStorage al montar
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedUser = localStorage.getItem(USER_KEY);
      
      if (savedToken && savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setToken(savedToken);
          setUser(parsedUser);
        } catch (error) {
          console.error('Error al cargar usuario desde localStorage:', error);
          // Limpiar datos corruptos
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
        }
      }
      setIsLoading(false);
    }
  }, []);

  // Función para guardar en localStorage y estado
  const saveAuth = useCallback((newToken: string, newUser: User) => {
    if (typeof window === 'undefined') return;

    // Guardar primero en localStorage
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    
    // Actualizar estado de forma síncrona
    setToken(newToken);
    setUser(newUser);
  }, []);

  // Función para limpiar autenticación
  const clearAuth = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    setToken(null);
    setUser(null);
  }, []);

  // Login
  const login = async (email: string, password: string): Promise<void> => {
    try {
      const response: LoginResponse = await api.login(email, password);
      
      if (!response.access_token || !response.user) {
        throw new Error('Respuesta de login inválida');
      }
      
      // Guardar autenticación
      saveAuth(response.access_token, response.user);
    } catch (error) {
      console.error('Error en login:', error);
      // Limpiar cualquier dato corrupto en caso de error
      clearAuth();
      throw error;
    }
  };

  // Logout
  const logout = () => {
    clearAuth();
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!token && !!user,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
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

"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { User } from "@/types";
import { authAPI } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ mfa_required?: boolean; email?: string; mfa_type?: string }>;
  register: (data: {
    full_name: string;
    email: string;
    phone_number?: string;
    password: string;
    password_confirm: string;
  }) => Promise<{ email: string }>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setTokens: (access: string, refresh: string) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const setTokens = useCallback((access: string, refresh: string) => {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const { data } = await authAPI.getProfile();
      setUser(data);
    } catch {
      setUser(null);
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) {
        if (!cancelled) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      try {
        const { data } = await authAPI.getProfile();
        if (!cancelled) setUser(data);
      } catch {
        if (!cancelled) {
          setUser(null);
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => { cancelled = true; };
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await authAPI.login({ email, password });

    if (data.mfa_required) {
      return { mfa_required: true, email, mfa_type: data.mfa_type };
    }

    setTokens(data.tokens.access, data.tokens.refresh);
    setUser(data.user);
    return {};
  };

  const register = async (regData: {
    full_name: string;
    email: string;
    phone_number?: string;
    password: string;
    password_confirm: string;
  }) => {
    const { data } = await authAPI.register(regData);
    return { email: data.user?.email || regData.email };
  };

  const logout = () => {
    const refresh = localStorage.getItem("refresh_token");
    if (refresh) {
      authAPI.logout({ refresh }).catch(() => {});
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, setUser, setTokens, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

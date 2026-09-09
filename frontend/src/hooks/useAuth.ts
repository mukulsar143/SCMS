import { useEffect, useState } from "react";
import {
  fetchCurrentUserApi,
  getStoredToken,
  loginApi,
  logoutApi,
  registerApi,
  setStoredToken,
} from "../services/api";
import type { AuthState, User } from "../types";

export function useAuth(): AuthState & {
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
} {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getStoredToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      const stored = getStoredToken();
      if (!stored) {
        setIsLoading(false);
        return;
      }

      try {
        const profile = await fetchCurrentUserApi();
        if (!cancelled) {
          setUser(profile);
          setToken(stored);
        }
      } catch {
        if (!cancelled) {
          setStoredToken(null);
          setUser(null);
          setToken(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    checkAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const resp = await loginApi(email, password);
      setUser(resp.user);
      setToken(resp.access_token);
      return resp.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const newUser = await registerApi(name, email, password);
      // Auto-login after registration
      await login(email, password);
      return newUser;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await logoutApi();
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    user,
    token,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
  };
}

import React, { createContext, useContext, useEffect, useState } from "react";
import { User, useGetCurrentUser } from "@workspace/api-client-react";
import { getAuthHeaders, removeAuthToken } from "@/lib/utils";
import { useLocation } from "wouter";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  logout: () => {},
  isAuthenticated: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const token = typeof window !== "undefined" ? localStorage.getItem("voiceful_token") : null;

  const { data: user, isLoading, isError } = useGetCurrentUser({
    request: { headers: getAuthHeaders() }
  });

  const logout = () => {
    removeAuthToken();
    window.location.href = "/login";
  };

  useEffect(() => {
    if (isError) {
      removeAuthToken();
    }
  }, [isError]);

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        isLoading: isLoading && !!token,
        isAuthenticated: !!user,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useGetMe, User } from "@workspace/api-client-react";
import { setAuthTokenGetter } from "@workspace/api-client-react/src/custom-fetch";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("nidaa_token"));
  
  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem("nidaa_token"));
  }, []);

  const { data: user, isLoading: isQueryLoading, isError, error } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  const isLoading = !!token && isQueryLoading;

  useEffect(() => {
    if (isError) {
      setToken(null);
      localStorage.removeItem("nidaa_token");
    }
  }, [isError]);

  const login = (newToken: string) => {
    localStorage.setItem("nidaa_token", newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("nidaa_token");
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
import { createContext, useContext, ReactNode } from "react";

interface AppContextType {
  appName: string;
}

const AppContext = createContext<AppContextType>({ appName: "نداء-غرام" });

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <AppContext.Provider value={{ appName: "نداء-غرام" }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAuth() {
  return useContext(AppContext);
}

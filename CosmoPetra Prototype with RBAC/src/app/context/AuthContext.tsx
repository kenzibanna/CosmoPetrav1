import { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "top-management" | "warehouse" | "manager" | "sales" | null;

interface AuthContextType {
  role: UserRole;
  setActiveRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>("top-management");

  const setActiveRole = (userRole: UserRole) => {
    setRole(userRole);
  };

  return (
    <AuthContext.Provider value={{ role, setActiveRole }}>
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

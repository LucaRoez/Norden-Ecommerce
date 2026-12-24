import { createContext, useState, type ReactNode } from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface StoredUser extends AuthUser {
  password: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  register: (name: string, email: string, password: string) => AuthUser | null ;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = "norden_users";
const SESSION_KEY = "norden_session";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(() => {
        const session = localStorage.getItem(SESSION_KEY);
        return session ? JSON.parse(session) : null;
    });

  const register = (name: string, email: string, password: string): AuthUser | null => {
    const users: StoredUser[] = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    if (users.some((u) => u.email === email)) return null;

    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      name,
      email,
      password,
    };

    const { password: _, ...publicUser } = newUser;

    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
    localStorage.setItem(SESSION_KEY, JSON.stringify(publicUser));

    setUser(publicUser);

    return publicUser;
  };

  const login = (email: string, password: string): boolean => {
    const users: StoredUser[] = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    const foundUser = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!foundUser) return false;

    const { password: _, ...publicUser } = foundUser;

    localStorage.setItem(SESSION_KEY, JSON.stringify(publicUser));
    setUser(publicUser);

    return true;
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

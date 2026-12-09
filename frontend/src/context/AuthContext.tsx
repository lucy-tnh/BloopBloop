/**
 * A global state manager for authentication
 * Instead of reading localStorage directly in every component (not triggering rerender when it changes)
 * the context holds token and userId in React state
 *
 * When login() or logout() is called, it updates the state and all components using useAuth() auto rerender
 * with the new values
 */

import { createContext, useContext, useState } from "react";

interface AuthContextType {
    token: string | null;
    userId: string | null;
    login: (token: string, userId: string) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
    token: null,
    userId: null,
    login: () => {},
    logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
    const [userId, setUserId] = useState<string | null>(localStorage.getItem("userId"));

    const login = (token: string, userId: string) => {
        localStorage.setItem("token", token);
        localStorage.setItem("userId", userId);
        setToken(token);
        setUserId(userId);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        setToken(null);
        setUserId(null);
    };

    return (
        <AuthContext.Provider value={{ token, userId, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
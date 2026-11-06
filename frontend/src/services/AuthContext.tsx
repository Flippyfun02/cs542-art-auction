import {createContext, useContext, useState, type ReactNode, useEffect} from "react";
import type {AccountUser} from "../types.ts"

type AuthContextValue = {
    user: AccountUser | null;
    login: (user: AccountUser) => void;
    logout: () => void;
    updateUser: (changes: Partial<AccountUser>) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: ReactNode}) {
    const [user, setCurrentUser] = useState<AccountUser | null>(() => {
        try {
            const saved = sessionStorage.getItem("user");
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    // single place that syncs storage, so login/logout/updateUser stay simple
    useEffect(() => {
        if (user) sessionStorage.setItem("user", JSON.stringify(user));
        else sessionStorage.removeItem("user");
    }, [user]);

    const login = (user: AccountUser) => setCurrentUser(user);
    const logout = () => setCurrentUser(null);
    const updateUser = (changes: Partial<AccountUser>) =>
        setCurrentUser((current) => (current ? {...current, ...changes} : current));

    return (
        <AuthContext.Provider value={{user, login, logout, updateUser}}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
}
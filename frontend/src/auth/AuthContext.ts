import { createContext, useContext } from "react";
import { UUID } from "crypto";
import { LoginInfo } from "../models/user";

interface AuthProps {
    id: UUID | null;
    email: string | null;
    token: string | null;
    login: (data: LoginInfo) => Promise<boolean>;
    register: (data: LoginInfo) => Promise<boolean>;
    logout: () => void;
}

export const AuthContext = createContext<AuthProps | undefined>(undefined);

export function useAuth(): AuthProps {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within an AuthProvider");
    return context;
}

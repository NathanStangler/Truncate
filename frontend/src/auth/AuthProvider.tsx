import { ReactNode, useState } from "react";
import { loginUser, registerUser } from "../api/api";
import { UUID } from "crypto";
import { LoginInfo, StoredUser } from "../models/user";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }: { children: ReactNode }) {
    const storedUser = localStorage.getItem('user');
    const parsedUser: StoredUser | null = storedUser ? JSON.parse(storedUser) as StoredUser : null;
    const [id, setID] = useState<UUID | null>(parsedUser ? parsedUser.id : null);
    const [email, setEmail] = useState<string | null>(parsedUser ? parsedUser.email : null);
    const [token, setToken] = useState<string | null>(parsedUser ? parsedUser.token : null);

    const login = async (data: LoginInfo): Promise<boolean> => {
        try {
            const response = await loginUser(data);
            const user = { id: response.id, email: data.email, token: response.token };
            setID(user.id);
            setEmail(user.email);
            setToken(user.token);
            localStorage.setItem("user", JSON.stringify(user));
            return true;
        } catch {
            return false;
        }
    }

    const register = async (data: LoginInfo): Promise<boolean> => {
        try {
            await registerUser(data);
            return true;
        } catch {
            return false;
        }
    }

    const logout = () => {
        setID(null);
        setEmail(null);
        setToken(null);
        localStorage.removeItem("user");
    }

    return (
        <AuthContext.Provider value={{ id, email, token, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
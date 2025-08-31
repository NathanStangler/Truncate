import { UUID } from "crypto";

export interface LoginInfo {
    email: string;
    password: string;
}

export interface User {
    id: string;
    email: string;
    role: string;
    banned: boolean;
}

export interface StoredUser {
    id: UUID;
    email: string;
    token: string;
}
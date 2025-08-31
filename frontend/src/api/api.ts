import axios, { AxiosResponse } from "axios";
import { UUID } from "crypto";
import { VisitStat } from "../models/visit";
import { LoginInfo, StoredUser, User } from "../models/user";
import { URL } from "../models/url";

interface LoginResponse {
    id: UUID;
    token: string;
}

interface UrlsResponse {
    urls: URL[];
    total: number;
}

interface CreateUrlResponse {
    short: string;
}

interface DaysStatResponse {
    days: { day: string; count: number }[];
}

interface StatResponse {
    total: number;
    items: { key: string; count: number }[];
}

interface UsersResponse {
    users: User[];
}

interface AllUrlsResponse {
    urls: URL[];
}

interface UserRoleResponse {
    role: string;
}

const api = axios.create({
    baseURL: String(import.meta.env.VITE_BACKEND_IP),
    headers: {
        "Accept": "application/json",
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use((config) => {
    const user = localStorage.getItem("user");
    if (user) {
        const { token } = JSON.parse(user) as StoredUser;
        if (token) {
            config.headers = config.headers || {};
            config.headers["Authorization"] = `Bearer ${token}`;
        }
    }
    return config;
}, (error: Error) => Promise.reject(error));

function handleApiError(error: unknown): never {
    if (axios.isAxiosError(error)) {
        const message = (error.response?.data as { error?: string })?.error || error.message;
        throw new Error(message);
    }
    throw new Error(String(error));
}

export async function loginUser(data: LoginInfo): Promise<LoginResponse> {
    try {
        const response: AxiosResponse<LoginResponse> = await api.post(`/api/login`, data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
}

export async function registerUser(data: LoginInfo): Promise<void> {
    try {
        await api.post(`/api/register`, data);
    } catch (error) {
        handleApiError(error);
    }
}

export async function getUrls(id: UUID | null, offset = 0, amount = 12, search = ""): Promise<UrlsResponse> {
    if (!id) return { urls: [], total: 0 };
    try {
        const params: Record<string, string | number> = { user: id, offset, amount };
        if (search) params.search = search;
        const response: AxiosResponse<UrlsResponse> = await api.get("/api/urls", { params });
        return response.data ?? { urls: [], total: 0 };
    } catch (error) {
        handleApiError(error);
    }
}

export async function createUrl(original: string): Promise<string> {
    try {
        const response: AxiosResponse<CreateUrlResponse> = await api.post("/api/create", { original });
        return response.data.short;
    } catch (error) {
        handleApiError(error);
    }
}

export async function getDaysStat(id: number, start: string | undefined, end: string | undefined): Promise<DaysStatResponse> {
    try {
        const response: AxiosResponse<DaysStatResponse> = await api.get("/api/analytics/days", {
            params: { id, start, end }
        });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
}

export async function getStat(stat: VisitStat, params: Record<string, string | number>): Promise<StatResponse> {
    try {
        const response: AxiosResponse<StatResponse> = await api.get(`/api/analytics/${stat}`, { params });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
}

export async function getAllUsers(): Promise<User[]> {
    try {
        const response: AxiosResponse<UsersResponse> = await api.get('/api/admin/users');
        return response.data.users || [];
    } catch (error) {
        handleApiError(error);
    }
}

export async function banUser(id: string, banned: boolean): Promise<void> {
    try {
        await api.post(`/api/admin/users/${id}/ban`, { banned });
    } catch (error) {
        handleApiError(error);
    }
}

export async function deleteUser(id: string): Promise<void> {
    try {
        await api.delete(`/api/admin/users/${id}`);
    } catch (error) {
        handleApiError(error);
    }
}

export async function getUrlById(id: number): Promise<URL> {
    try {
        const response: AxiosResponse<URL> = await api.get(`/api/url/${id}`);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
}

export async function deleteURL(id: number): Promise<void> {
    try {
        await api.delete(`/api/admin/urls/${id}`);
    } catch (error) {
        handleApiError(error);
    }
}

export async function editURL(id: number, user_id: string, short: string, original: string): Promise<void> {
    try {
        await api.post(`/api/admin/urls/${id}`, { user_id, short, original });
    } catch (error) {
        handleApiError(error);
    }
}

export async function getAllURLs(filters: { user?: string; original?: string; short?: string }): Promise<URL[]> {
    try {
        const params = new URLSearchParams();
        if (filters.user) params.append('user', filters.user);
        if (filters.original) params.append('original', filters.original);
        if (filters.short) params.append('short', filters.short);
        const response: AxiosResponse<AllUrlsResponse> = await api.get(`/api/admin/urls?${params.toString()}`);
        return response.data.urls || [];
    } catch (error) {
        handleApiError(error);
    }
}

export async function getUserRole(): Promise<string> {
    try {
        const response: AxiosResponse<UserRoleResponse> = await api.get('/api/user/role');
        return response.data.role;
    } catch (error) {
        handleApiError(error);
    }
}
import { describe, it, expect, vi, beforeEach } from "vitest";
import * as api from "./api";
import { VisitStat } from "../models/visit";
import { LoginInfo } from "../models/user";
import { randomUUID } from "crypto";
import { AxiosError } from "axios";

const mockedAxios = vi.hoisted(() => ({
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
}));

vi.mock('axios', async () => {
    return {
        default: {
            create: vi.fn(() => ({
                get: mockedAxios.get,
                post: mockedAxios.post,
                delete: mockedAxios.delete,
                interceptors: {
                    request: {
                        use: vi.fn(),
                    },
                },
            })),
            isAxiosError: (error: AxiosError) => error.isAxiosError,
        },
    };
});

describe("api", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("loginUser", () => {
        it("should return login response", async () => {
            const loginData: LoginInfo = { email: "email@test.com", password: "password" };
            const response = { data: { id: "uuid", token: "token" } };
            mockedAxios.post.mockResolvedValueOnce(response);

            const result = await api.loginUser(loginData);
            expect(result).toEqual(response.data);
            expect(mockedAxios.post).toHaveBeenCalledWith("/api/login", loginData);
        });

        it("should throw error on failed login", async () => {
            mockedAxios.post.mockRejectedValueOnce({ isAxiosError: true, response: { data: { error: "fail" } } });
            await expect(api.loginUser({ email: "email@test.com", password: "password" })).rejects.toThrow("fail");
        });
    });

    describe("registerUser", () => {
        it("should post registration data", async () => {
            mockedAxios.post.mockResolvedValueOnce({});
            await expect(api.registerUser({ email: "email@test.com", password: "password" })).resolves.toBeUndefined();
            expect(mockedAxios.post).toHaveBeenCalledWith("/api/register", { email: "email@test.com", password: "password" });
        });
    });

    describe("getUrls", () => {
        it("should return empty array if id is null", async () => {
            const result = await api.getUrls(null);
            expect(result).toEqual({ urls: [], total: 0 });
        });

        it("should return urls response", async () => {
            const response = { data: { urls: [{ id: 1 }], total: 1 } };
            mockedAxios.get.mockResolvedValueOnce(response);
            const result = await api.getUrls(randomUUID());
            expect(result).toEqual(response.data);
            expect(mockedAxios.get).toHaveBeenCalled();
        });
    });

    describe("createUrl", () => {
        it("should return short url", async () => {
            mockedAxios.post.mockResolvedValueOnce({ data: { short: "AAAAAA" } });
            const result = await api.createUrl("http://test.com");
            expect(result).toBe("AAAAAA");
            expect(mockedAxios.post).toHaveBeenCalledWith("/api/create", { original: "http://test.com" });
        });
    });

    describe("getDaysStat", () => {
        it("should return days stat", async () => {
            const response = { data: { days: [{ day: "08-28-2025", count: 5 }] } };
            mockedAxios.get.mockResolvedValueOnce(response);
            const result = await api.getDaysStat(1, "08-28-2025", "08-28-2025");
            expect(result).toEqual(response.data);
            expect(mockedAxios.get).toHaveBeenCalled();
        });
    });

    describe("getStat", () => {
        it("should return stat response", async () => {
            const response = { data: { total: 10, items: [{ key: "USA", count: 5 }] } };
            mockedAxios.get.mockResolvedValueOnce(response);
            const result = await api.getStat("country" as VisitStat, { id: 1 });
            expect(result).toEqual(response.data);
            expect(mockedAxios.get).toHaveBeenCalled();
        });
    });

    describe("getAllUsers", () => {
        it("should return users array", async () => {
            const response = { data: { users: [{ id: "1", email: "email@test.com" }] } };
            mockedAxios.get.mockResolvedValueOnce(response);
            const result = await api.getAllUsers();
            expect(result).toEqual(response.data.users);
            expect(mockedAxios.get).toHaveBeenCalledWith("/api/admin/users");
        });
    });

    describe("banUser", () => {
        it("should post ban user", async () => {
            mockedAxios.post.mockResolvedValueOnce({});
            await expect(api.banUser("1", true)).resolves.toBeUndefined();
            expect(mockedAxios.post).toHaveBeenCalledWith("/api/admin/users/1/ban", { banned: true });
        });
    });

    describe("deleteUser", () => {
        it("should delete user", async () => {
            mockedAxios.delete.mockResolvedValueOnce({});
            await expect(api.deleteUser("1")).resolves.toBeUndefined();
            expect(mockedAxios.delete).toHaveBeenCalledWith("/api/admin/users/1");
        });
    });

    describe("getUrlById", () => {
        it("should return url by id", async () => {
            const response = { data: { id: 1, short: "AAAAAA", original: "http://test.com" } };
            mockedAxios.get.mockResolvedValueOnce(response);
            const result = await api.getUrlById(1);
            expect(result).toEqual(response.data);
            expect(mockedAxios.get).toHaveBeenCalledWith("/api/url/1");
        });
    });

    describe("deleteURL", () => {
        it("should delete url", async () => {
            mockedAxios.delete.mockResolvedValueOnce({});
            await expect(api.deleteURL(1)).resolves.toBeUndefined();
            expect(mockedAxios.delete).toHaveBeenCalledWith("/api/admin/urls/1");
        });
    });

    describe("editURL", () => {
        it("should post edit url", async () => {
            mockedAxios.post.mockResolvedValueOnce({});
            await expect(api.editURL(1, "1", "AAAAAA", "http://test.com")).resolves.toBeUndefined();
            expect(mockedAxios.post).toHaveBeenCalledWith("/api/admin/urls/1", { user_id: "1", short: "AAAAAA", original: "http://test.com" });
        });
    });

    describe("getAllURLs", () => {
        it("should return all urls", async () => {
            const response = { data: { urls: [{ id: 1 }] } };
            mockedAxios.get.mockResolvedValueOnce(response);
            const result = await api.getAllURLs({ user: "1", original: "http://test.com", short: "AAAAAA" });
            expect(result).toEqual(response.data.urls);
            expect(mockedAxios.get).toHaveBeenCalled();
        });
    });

    describe("getUserRole", () => {
        it("should return user role", async () => {
            const response = { data: { role: "admin" } };
            mockedAxios.get.mockResolvedValueOnce(response);
            const result = await api.getUserRole();
            expect(result).toBe("admin");
            expect(mockedAxios.get).toHaveBeenCalledWith("/api/user/role");
        });
    });
});
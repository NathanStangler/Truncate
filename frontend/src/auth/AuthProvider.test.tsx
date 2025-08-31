import { beforeEach, describe, expect, it, Mock, vi } from "vitest";
import { AuthProvider } from "./AuthProvider";
import { useAuth } from "./AuthContext";
import { act, render, screen } from "@testing-library/react";
import '@testing-library/jest-dom'
import { loginUser, registerUser } from "../api/api";
import { randomUUID } from "crypto";
import { useState } from "react";

const user = {
    id: randomUUID(),
    email: "test@example.com",
    password: "password",
    token: "token"
};

vi.mock("../api/api", () => ({
    loginUser: vi.fn(),
    registerUser: vi.fn()
}));

function TestComponent() {
    const { id, email, token, login, register, logout } = useAuth();
    const [registerResult, setRegisterResult] = useState<boolean>(false);
    return (
        <div>
            <div>id: {id || "null"}</div>
            <div>email: {email || "null"}</div>
            <div>token: {token || "null"}</div>
            <button onClick={() => login({ email: user.email, password: user.password })}>Login</button>
            <button onClick={async() => {
                const result = await register({ email: user.email, password: user.password });
                setRegisterResult(result);
            }}>Register</button>
            <div>registerResult: {String(registerResult)}</div>
            <button onClick={logout}>Logout</button>
        </div>
    )
}

function renderer() {
    return render(
        <AuthProvider>
            <TestComponent />
        </AuthProvider>
    );
}

describe("AuthProvider", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("should have no user if localStorage is empty", () => {
        renderer();
        expect(screen.getByText("id: null")).toBeInTheDocument();
        expect(screen.getByText("email: null")).toBeInTheDocument();
        expect(screen.getByText("token: null")).toBeInTheDocument();
    });

    it("should have the user from localStorage", () => {
        localStorage.setItem("user", JSON.stringify(user));
        renderer();
        expect(screen.getByText(`id: ${user.id}`)).toBeInTheDocument();
        expect(screen.getByText(`email: ${user.email}`)).toBeInTheDocument();
        expect(screen.getByText(`token: ${user.token}`)).toBeInTheDocument();
    });

    it("should login the user", async () => {
        (loginUser as Mock).mockResolvedValue({ id: user.id, token: user.token });
        renderer();
        await act(async () => {
            screen.getByText("Login").click();
        });
        expect(screen.getByText(`id: ${user.id}`)).toBeInTheDocument();
        expect(screen.getByText(`email: ${user.email}`)).toBeInTheDocument();
        expect(screen.getByText(`token: ${user.token}`)).toBeInTheDocument();
        expect(localStorage.getItem("user")).toContain(user.email);
    });

    it("should return false on login failure", async () => {
        (loginUser as Mock).mockRejectedValue(new Error("fail"));
        renderer();
        await act(async () => {
            screen.getByText("Login").click();
        });
        expect(screen.getByText("id: null")).toBeInTheDocument();
        expect(screen.getByText("email: null")).toBeInTheDocument();
        expect(screen.getByText("token: null")).toBeInTheDocument();
        expect(localStorage.getItem("user")).toBeNull();
    });

    it("should return true on register", async () => {
        (registerUser as Mock).mockResolvedValue({});
        renderer();
        await act(async () => {
            screen.getByText("Register").click();
        });
        expect(screen.getByText("registerResult: true")).toBeInTheDocument();
    });

    it("should return false on register failure", async () => {
        (registerUser as Mock).mockRejectedValue(new Error("fail"));
        renderer();
        await act(async () => {
            screen.getByText("Register").click();
        });
        expect(screen.getByText("registerResult: false")).toBeInTheDocument();
    });

    it("should logout the user", async () => {
        localStorage.setItem("user", JSON.stringify(user));
        renderer();
        await act(async () => {
            screen.getByText("Logout").click();
        });
        expect(screen.getByText("id: null")).toBeInTheDocument();
        expect(screen.getByText("email: null")).toBeInTheDocument();
        expect(screen.getByText("token: null")).toBeInTheDocument();
        expect(localStorage.getItem("user")).toBeNull();
    });
});

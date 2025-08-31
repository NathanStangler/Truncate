import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import '@testing-library/jest-dom'
import Login from "./Login";

const loginMock = vi.fn();
vi.mock("../auth/AuthContext", () => ({
    useAuth: () => ({
        login: loginMock,
    }),
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", () => {
    return {
        useNavigate: () => mockNavigate,
    };
});

describe("Login", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        sessionStorage.clear();
    });

    it("should render login form", () => {
        render(<Login />);
        expect(screen.getByLabelText("Email")).toBeInTheDocument();
        expect(screen.getByLabelText("Password")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
        expect(screen.getByText("Don't have an account?")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
    });

    it("should render invalid messages", async () => {
        render(<Login />);
        fireEvent.click(screen.getByRole("button", { name: "Login" }));
        await waitFor(() => {
            expect(screen.getByText("Email is required")).toBeInTheDocument();
            expect(screen.getByText("Password is required")).toBeInTheDocument();
        });
    });

    it("should render invalid message for short password", async () => {
        render(<Login />);
        fireEvent.change(screen.getByLabelText("Email"), { target: { value: "email@test.com" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "pass" } });
        fireEvent.click(screen.getByRole("button", { name: "Login" }));
        await waitFor(() => {
            expect(screen.getByText("Password must be at least 6 characters")).toBeInTheDocument();
        });
    });

    it("should login and navigate to /dashboard", async () => {
        loginMock.mockResolvedValue(true);
        render(<Login />);
        fireEvent.change(screen.getByLabelText("Email"), { target: { value: "email@test.com" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password" } });
        fireEvent.click(screen.getByRole("button", { name: "Login" }));
        await waitFor(() => {
            expect(loginMock).toHaveBeenCalledWith({ email: "email@test.com", password: "password" });
            expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
        });
    });

    it("should login and navigate to /create if pending_original is set", async () => {
        sessionStorage.setItem("pending_original", "1");
        loginMock.mockResolvedValue(true);
        render(<Login />);
        fireEvent.change(screen.getByLabelText("Email"), { target: { value: "email@test.com" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password" } });
        fireEvent.click(screen.getByRole("button", { name: "Login" }));
        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith("/create");
        });
    });

    it("should render error message", async () => {
        loginMock.mockResolvedValue(false);
        render(<Login />);
        fireEvent.change(screen.getByLabelText("Email"), { target: { value: "email@test.com" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password" } });
        fireEvent.click(screen.getByRole("button", { name: "Login" }));
        await waitFor(() => {
            expect(screen.getByText("Login failed.")).toBeInTheDocument();
        });
    });
});
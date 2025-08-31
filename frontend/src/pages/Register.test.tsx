import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import '@testing-library/jest-dom'
import { describe, it, expect, vi } from "vitest";
import Register from "./Register";

const registerMock = vi.fn();
vi.mock("../auth/AuthContext", () => ({
    useAuth: () => ({
        register: registerMock,
    }),
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", () => {
    return {
        useNavigate: () => mockNavigate,
    };
});

describe("Register", () => {
    it("should render the form", () => {
        render(<Register />);
        expect(screen.getByLabelText("Email")).toBeInTheDocument();
        expect(screen.getByLabelText("Password")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Register" })).toBeInTheDocument();
        expect(screen.getByText("Already have an account?")).toBeInTheDocument();
    });

    it("should render invalid messages", async () => {
        render(<Register />);
        fireEvent.click(screen.getByRole("button", { name: "Register" }));
        await waitFor(() => {
            expect(screen.getByText("Email is required")).toBeInTheDocument();
            expect(screen.getByText("Password is required")).toBeInTheDocument();
        });
    });

    it("should render invalid message for short password", async () => {
        render(<Register />);
        fireEvent.change(screen.getByLabelText("Email"), { target: { value: "email@test.com" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "pass" } });
        fireEvent.click(screen.getByRole("button", { name: "Register" }));
        await waitFor(() => {
            expect(screen.getByText("Password must be at least 6 characters")).toBeInTheDocument();
        });
    });

    it("should register and navigate to /login", async () => {
        registerMock.mockResolvedValue(true);
        render(<Register />);
        fireEvent.change(screen.getByLabelText("Email"), { target: { value: "email@test.com" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password" } });
        fireEvent.click(screen.getByRole("button", { name: "Register" }));
        await waitFor(() => {
            expect(registerMock).toHaveBeenCalledWith({ email: "email@test.com", password: "password" });
            expect(mockNavigate).toHaveBeenCalledWith("/login");
        });
    });

    it("should render error message", async () => {
        registerMock.mockResolvedValue(false);
        render(<Register />);
        fireEvent.change(screen.getByLabelText("Email"), { target: { value: "email@test.com" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password" } });
        fireEvent.click(screen.getByRole("button", { name: "Register" }));
        await waitFor(() => {
            expect(screen.getByText("Registration failed.")).toBeInTheDocument();
        });
    });
});
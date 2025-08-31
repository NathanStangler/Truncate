import { describe, it, expect, vi, beforeEach, Mock } from "vitest";
import { render, screen, act } from "@testing-library/react";
import '@testing-library/jest-dom'
import Navigation from "./Navigation";
import { getUserRole } from "../api/api";
import { useAuth } from "../auth/AuthContext";
import { randomUUID } from "crypto";

vi.mock("../api/api", () => ({
    getUserRole: vi.fn(),
}));

vi.mock("react-router-dom", () => {
    return {
        NavLink: ({ to, children }: { to: string; children: React.ReactNode }) => (
            <a href={to}>{children}</a>
        ),
        useLocation: vi.fn(),
    };
});

vi.mock("../theme/ThemeContext", () => ({
    useTheme: () => ({
        darkMode: false,
        toggleTheme: vi.fn(),
    }),
}));

vi.mock("../auth/AuthContext");

const auth = {
    id: randomUUID(),
    email: "test@email.com",
    token: "token",
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
};

describe("Navigation", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should render unauthenticated links when not authenticated", async () => {
        vi.mocked(useAuth).mockReturnValue({ ...auth, token: null });
        render(<Navigation />);

        expect(screen.getByText("Home")).toBeInTheDocument();
        expect(screen.getByText("Login")).toBeInTheDocument();
        expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
        expect(screen.queryByText("Logout")).not.toBeInTheDocument();
    });

    it("should render authenticated links for user", async () => {
        vi.mocked(useAuth).mockReturnValue(auth);
        (getUserRole as Mock).mockResolvedValue("user");
        await act(async () => {
            render(<Navigation />);
        });

        expect(screen.getByText("Home")).toBeInTheDocument();
        expect(screen.getByText("Dashboard")).toBeInTheDocument();
        expect(screen.getByText("Create")).toBeInTheDocument();
        expect(screen.getByText("Logout")).toBeInTheDocument();
        expect(screen.queryByText("Management")).not.toBeInTheDocument();
    });

    it("should render Management link for admin", async () => {
        vi.mocked(useAuth).mockReturnValue(auth);
        (getUserRole as Mock).mockResolvedValue("admin");
        await act(async () => {
            render(<Navigation />);
        });

        expect(screen.getByText("Management")).toBeInTheDocument();
    });
});
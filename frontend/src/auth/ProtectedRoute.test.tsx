import { render, screen } from "@testing-library/react";
import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "./AuthContext";
import { beforeEach, describe, expect, it, Mock, vi } from "vitest";
import "@testing-library/jest-dom";

vi.mock("./AuthContext", () => ({
    useAuth: vi.fn(),
}));

describe("ProtectedRoute", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should render children when logged in", () => {
        (useAuth as Mock).mockReturnValue({ token: "token" });

        render(
            <ProtectedRoute>
                <div>Protected</div>
            </ProtectedRoute>
        );

        expect(screen.getByText("Protected")).toBeInTheDocument();
    });

    it("should render Forbidden when not logged in", () => {
        (useAuth as Mock).mockReturnValue({ token: null });

        render(
            <ProtectedRoute>
                <div>Protected</div>
            </ProtectedRoute>
        );

        expect(screen.getByText("403 - Forbidden")).toBeInTheDocument();
        expect(screen.queryByText("Protected")).not.toBeInTheDocument();
    });
});
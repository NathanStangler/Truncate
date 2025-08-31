import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Logout from "./Logout";

const mockLogout = vi.fn();
vi.mock("../auth/AuthContext", () => ({
    useAuth: () => ({
        logout: mockLogout,
    }),
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", () => {
    return {
        useNavigate: () => mockNavigate,
    };
});

describe("Logout", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should logout and navigate to /login", () => {
        render(<Logout />);
        expect(mockLogout).toHaveBeenCalled();
        expect(mockNavigate).toHaveBeenCalledWith("/login");
    });
});
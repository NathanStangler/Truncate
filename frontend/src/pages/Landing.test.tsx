import { render, screen, fireEvent } from "@testing-library/react";
import '@testing-library/jest-dom'
import { beforeEach, describe, expect, it, Mock, vi } from "vitest";
import Landing from "./Landing";
import { useAuth } from "../auth/AuthContext";

vi.mock("../auth/AuthContext", () => ({
    useAuth: vi.fn(),
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", () => {
    return {
        useNavigate: () => mockNavigate,
    };
});

describe("Landing", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        (useAuth as Mock).mockReturnValue({ token: null });
        sessionStorage.clear();
    });

    it("should render title", () => {
        render(<Landing />);
        expect(screen.getByText("Truncate")).toBeInTheDocument();
        expect(screen.getByText("Create short URLs. Track redirects, geolocation, and device analytics.")).toBeInTheDocument();
    });

    it("should render url shortener", () => {
        render(<Landing />);
        expect(screen.getByPlaceholderText("Paste long URL")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Shorten" })).toBeInTheDocument();
    });

    it('should render detail cards', () => {
        render(<Landing />);
        expect(screen.getByText("Custom Domain")).toBeInTheDocument();
        expect(screen.getByText("Create links using your own domain.")).toBeInTheDocument();
        expect(screen.getByText("Analytics")).toBeInTheDocument();
        expect(screen.getByText("Track geolocation, device, and time-based analytics for every link.")).toBeInTheDocument();
    });

    it("should disable shorten button when input is empty", () => {
        render(<Landing />);
        expect(screen.getByRole("button", { name: "Shorten" })).toBeDisabled();
    });

    it("should enable shorten button when input is not empty", () => {
        render(<Landing />);
        fireEvent.change(screen.getByPlaceholderText("Paste long URL"), {
            target: { value: "test.com" },
        });
        expect(screen.getByRole("button", { name: "Shorten" })).not.toBeDisabled();
    });

    it("should navigate to /login if not authenticated", () => {
        render(<Landing />);
        fireEvent.change(screen.getByPlaceholderText("Paste long URL"), {
            target: { value: "test.com" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Shorten" }));
        expect(sessionStorage.getItem("pending_original")).toBe("https://test.com");
        expect(mockNavigate).toHaveBeenCalledWith("/login");
    });

    it("should navigate to /create if authenticated", () => {
        (useAuth as Mock).mockReturnValue({ token: "token" });
        render(<Landing />);
        fireEvent.change(screen.getByPlaceholderText("Paste long URL"), {
            target: { value: "https://test.com" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Shorten" }));
        expect(sessionStorage.getItem("pending_original")).toBe("https://test.com");
        expect(mockNavigate).toHaveBeenCalledWith("/create");
    });
});
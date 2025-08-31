import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import '@testing-library/jest-dom'
import Dashboard from "./Dashboard";
import { getUrls } from "../api/api";
import { SnackbarProvider } from "notistack";
import { MemoryRouter } from "react-router-dom";
import { vi, describe, beforeEach, it, expect, Mock } from "vitest";
import { URL } from "../models/url";

vi.mock("../auth/AuthContext", () => ({
    useAuth: vi.fn(() => ({ id: "user1" })),
}));

vi.mock("../api/api", () => ({
    getUrls: vi.fn(),
}));

vi.mock("../components/UrlCard", () => ({
    default: (url: URL) => <div data-testid="UrlCard">{url.short}</div>,
}));

const urls = [
    { id: 1, short: "AAAAAA", original: "http://test1.com" },
    { id: 2, short: "BBBBBB", original: "http://test2.com" },
];

function renderer() {
    return render(
        <SnackbarProvider>
            <MemoryRouter>
                <Dashboard />
            </MemoryRouter>
        </SnackbarProvider>
    );
}

describe("Dashboard", () => {
    beforeEach(() => {
        (getUrls as Mock).mockResolvedValue({ urls: urls, total: 2 });
    });

    it('should render title', async () => {
        await act(async () => {
            renderer();
        });
        expect(screen.getByText("Dashboard")).toBeInTheDocument();
        expect(screen.getByText("Your Shortened URLs")).toBeInTheDocument();
    });

    it('should render create link', async () => {
        await act(async () => {
            renderer();
        });
        expect(screen.getByRole("button", { name: "Create Short URL" })).toBeInTheDocument();
    });

    it("should render search", async () => {
        await act(async () => {
            renderer();
        });
        expect(screen.getByPlaceholderText("Search URLs")).toBeInTheDocument();
    });

    it("should render total URLs", async () => {
        await act(async () => {
            renderer();
        });
        expect(screen.getByText("Total URLs")).toBeInTheDocument();
        expect(await screen.findByText("2")).toBeInTheDocument();
    });

    it("should render UrlCards", async () => {
        await act(async () => {
            renderer();
        });
        expect(await screen.findAllByTestId("UrlCard")).toHaveLength(urls.length);
    });

    it("should render no URLs found message", async () => {
        (getUrls as Mock).mockResolvedValue({ urls: [], total: 0 });
        await act(async () => {
            renderer();
        });
        expect(await screen.findByText("No URLs found.")).toBeInTheDocument();
    });

    it("should change search", async () => {
        await act(async () => {
            renderer();
        });
        fireEvent.change(screen.getByPlaceholderText("Search URLs"), { target: { value: "test" } });
        await waitFor(() => expect(getUrls).toHaveBeenCalledWith("user1", 0, 12, "test"));
    });
});
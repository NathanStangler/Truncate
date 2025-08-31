import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import '@testing-library/jest-dom'
import UrlCard from "./UrlCard";
import { URL } from "../models/url";
import { SnackbarProvider, useSnackbar } from "notistack";

vi.mock("react-router-dom", () => {
    return {
        NavLink: ({ to, children }: { to: string; children: React.ReactNode }) => (
            <a href={to}>{children}</a>
        ),
        Link: ({ children }: { children: React.ReactNode }) => (
            <a>{children}</a>
        ),
        useLocation: vi.fn(),
    };
});

const url: URL = {
    id: 1,
    email: 'email@test.com',
    short: 'AAAAAA',
    original: 'http://test.com',
    user_id: '2',
    created: new Date().toLocaleString(),
};

function renderer() {
    return render(
        <SnackbarProvider>
            <UrlCard url={url} />
        </SnackbarProvider>
    )
}

describe("UrlCard", () => {
    it("should render short and original URLs", () => {
        renderer();
        expect(screen.getAllByText(url.short)).toHaveLength(2);
        expect(screen.getByText(url.original)).toBeInTheDocument();
    });

    it("should render avatar", () => {
        renderer();
        const avatar: HTMLImageElement = screen.getByAltText("Favicon");
        expect(avatar.src).toBe("https://www.google.com/s2/favicons?sz=48&domain=http://test.com");
    });

    it("should copy short link to clipboard", () => {
        vi.mock("notistack", () => ({
            SnackbarProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
            useSnackbar: () => ({
                enqueueSnackbar: vi.fn(),
            }),
        }));
        Object.assign(navigator, {
            clipboard: {
                writeText: vi.fn(),
            },
        });
        renderer();
        fireEvent.click(screen.getByLabelText("Copy short link"));
        // eslint-disable-next-line @typescript-eslint/unbound-method
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(url.short);
        waitFor(() => {
            expect(useSnackbar().enqueueSnackbar).toHaveBeenCalledWith("Short link copied!", { variant: "success" });
        });
    });

    it("should render created date", () => {
        renderer();
        expect(screen.getByText(new Date(url.created).toLocaleDateString())).toBeInTheDocument();
    });

    it("should render info link", () => {
        renderer();
        expect(screen.getByText("Info").closest("a")).toHaveAttribute("href", `/info/${url.id}`);
    });
});
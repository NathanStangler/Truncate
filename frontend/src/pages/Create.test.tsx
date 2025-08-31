import { render, screen, fireEvent } from "@testing-library/react";
import '@testing-library/jest-dom'
import Create from "./Create";
import { vi, describe, beforeEach, it, expect, Mock } from "vitest";
import { createUrl } from "../api/api";

vi.mock("../api/api", () => ({
    createUrl: vi.fn(),
}));

describe("Create", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        sessionStorage.clear();
    });

    it("should render title and info", () => {
        render(<Create />);
        expect(screen.getByText("Create Short URL")).toBeInTheDocument();
        expect(screen.getByText("Paste your long URL below and get a short, trackable link instantly.")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Paste long URL here")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Shorten URL" })).toBeInTheDocument();
    });

    it("should render invalid message", async () => {
        render(<Create />);
        fireEvent.change(screen.getByPlaceholderText("Paste long URL here"), {
            target: { value: "invalid" },
        });
        fireEvent.blur(screen.getByPlaceholderText("Paste long URL here"));
        fireEvent.click(screen.getByRole("button", { name: "Shorten URL" }));
        expect(await screen.findByText("Enter a valid URL")).toBeInTheDocument();
    });

    it("should submit URL and render short URL", async () => {
        (createUrl as Mock).mockResolvedValue("AAAAAA");
        render(<Create />);
        fireEvent.change(screen.getByPlaceholderText("Paste long URL here"), {
            target: { value: "http://test.com" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Shorten URL" }));
        expect(await screen.findByDisplayValue("AAAAAA")).toBeInTheDocument();
    });

    it("should render error message", async () => {
        (createUrl as Mock).mockRejectedValue(new Error("fail"));
        render(<Create />);
        fireEvent.change(screen.getByPlaceholderText("Paste long URL here"), {
            target: { value: "http://test.com" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Shorten URL" }));
        expect(await screen.findByText("Failed to shorten URL")).toBeInTheDocument();
    });

    it("should initially fill form with pending_original from sessionStorage", () => {
        sessionStorage.setItem("pending_original", "http://test.com");
        render(<Create />);
        expect(screen.getByDisplayValue("http://test.com")).toBeInTheDocument();
        expect(sessionStorage.getItem("pending_original")).toBeNull();
    });
});
import { describe, it, expect, vi, beforeEach, Mock } from "vitest";
import { act, render, screen } from "@testing-library/react";
import '@testing-library/jest-dom'
import { ThemeProvider } from "./ThemeProvider";
import { useTheme } from "./ThemeContext";

function TestComponent() {
    const theme = useTheme();
    return (
        <div>
            <div>darkMode: {theme.darkMode.toString()}</div>
            <button onClick={theme.toggleTheme}>Toggle</button>
        </div>
    )
}

function renderer() {
    return render(
        <ThemeProvider>
            <TestComponent />
        </ThemeProvider>
    );
}

describe("ThemeProvider", () => {
    beforeEach(() => {
        vi.restoreAllMocks();
        vi.stubGlobal("localStorage", {
            getItem: vi.fn(() => null),
            setItem: vi.fn(),
        });
    });

    it("should render children", () => {
        render(
            <ThemeProvider>
                <div>children</div>
            </ThemeProvider>
        );
        expect(screen.getByText("children")).toBeInTheDocument();
    });

    it("should render with darkMode set to false", () => {
        renderer();
        expect(screen.getByText("darkMode: false")).toBeInTheDocument();
    });

    it("should render with darkMode set to true", () => {
        (window.localStorage.getItem as Mock).mockReturnValueOnce("true");
        renderer();
        expect(screen.getByText("darkMode: true")).toBeInTheDocument();
    });

    it("should toggle darkMode", async () => {
        renderer();
        expect(screen.getByText("darkMode: false")).toBeInTheDocument();
        await act(async () => {
            screen.getByText("Toggle").click();
        });
        expect(screen.getByText("darkMode: true")).toBeInTheDocument();
        // eslint-disable-next-line @typescript-eslint/unbound-method
        expect(window.localStorage.setItem).toHaveBeenCalledWith("darkMode", "true");
    });
});
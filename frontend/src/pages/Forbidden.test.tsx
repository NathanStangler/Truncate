import { render, screen } from "@testing-library/react";
import '@testing-library/jest-dom'
import Forbidden from "./Forbidden";
import { describe, expect, it } from "vitest";

describe("Forbidden", () => {
    it("should render title", () => {
        render(<Forbidden />);
        expect(screen.getByText("403 - Forbidden")).toBeInTheDocument();
    });

    it("should render permission denied message", () => {
        render(<Forbidden />);
        expect(screen.getByText("You do not have permission to access this page.")).toBeInTheDocument();
    });
});
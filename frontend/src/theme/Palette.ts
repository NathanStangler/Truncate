import { PaletteOptions } from "@mui/material";

export const getPalette = (darkMode: boolean): PaletteOptions => ({
    mode: darkMode ? "dark" : "light",
    primary: {
        main: "#00b894",
        light: "#00e6b2",
        dark: "#008e6b",
    },
    background: {
        default: darkMode ? "#181c1f" : "#f4f7fa",
        paper: darkMode ? "#23272a" : "#ffffff",
    },
    text: {
        primary: darkMode ? "#f4f6fa" : "#1a1a1a",
        secondary: darkMode ? "#b0b8c1" : "#555555",
        disabled: darkMode ? "#7a7a7a" : "#b0b8c1"
    },
    divider: darkMode ? "#333" : "#e0e0e0",
    error: {
        main: "#e53935"
    },
    warning: {
        main: "#ffa726"
    },
    info: {
        main: "#29b6f6"
    },
    success: {
        main: "#43a047"
    }
});

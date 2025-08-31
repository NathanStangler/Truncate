import { ReactNode, useMemo, useState } from "react";
import { ThemeProvider as MaterialThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { SnackbarProvider } from "notistack";
import { getPalette } from "./Palette";
import { getTypography } from "./Typography";
import { getComponents } from "./Component";
import { ThemeContext } from "./ThemeContext";

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [darkMode, setDarkMode] = useState<boolean>(() => {
        const stored = localStorage.getItem("darkMode");
        return stored ? Boolean(JSON.parse(stored)) : false;
    });

    const toggleTheme = () => {
        localStorage.setItem("darkMode", JSON.stringify(!darkMode));
        setDarkMode(!darkMode);
    };

    const palette = useMemo(() => createTheme({
        palette: getPalette(darkMode)
    }), [darkMode]);

    const theme = useMemo(() => createTheme({
        ...palette,
        typography: getTypography(),
        components: getComponents(palette),
        shape: {
            borderRadius: 16,
        }
    }), [palette]);

    return (
        <ThemeContext.Provider value={{ darkMode, toggleTheme }}>
            <MaterialThemeProvider theme={theme}>
                <SnackbarProvider maxSnack={3}>
                    <CssBaseline />
                    {children}
                </SnackbarProvider>
            </MaterialThemeProvider>
        </ThemeContext.Provider>
    );
};
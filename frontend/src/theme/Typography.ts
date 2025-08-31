import { TypographyVariantsOptions } from "@mui/material";

export const getTypography = (): TypographyVariantsOptions => ({
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 900, fontSize: 44, letterSpacing: -2, lineHeight: 1.1 },
    h2: { fontWeight: 800, fontSize: 36, letterSpacing: -1, lineHeight: 1.15 },
    h3: { fontWeight: 700, fontSize: 28, letterSpacing: -0.5, lineHeight: 1.2 },
    h4: { fontWeight: 700, fontSize: 22, letterSpacing: -0.2, lineHeight: 1.25 },
    h5: { fontWeight: 600, fontSize: 18 },
    h6: { fontWeight: 600, fontSize: 16 },
    body1: { fontSize: 17, fontWeight: 500 },
    body2: { fontSize: 15, fontWeight: 400 },
    button: { fontWeight: 700, fontSize: 16, letterSpacing: 0.5 },
    subtitle1: { fontWeight: 500, fontSize: 15 },
    subtitle2: { fontWeight: 400, fontSize: 14 },
});

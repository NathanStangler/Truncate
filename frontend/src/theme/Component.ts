import { Components, Theme } from "@mui/material";

export const getComponents = (theme: Theme): Components<Omit<Theme, "components">> => ({
    MuiAppBar: {
        styleOverrides: {
            root: {
                borderRadius: 16,
                background: theme.palette.background.paper,
            },
        },
    },
    MuiToolbar: {
        styleOverrides: {
            root: {
                minHeight: 64,
                paddingLeft: 32,
                paddingRight: 32,
            },
        },
    },
    MuiButton: {
        styleOverrides: {
            root: {
                borderRadius: 16,
                textTransform: "none",
                fontWeight: 600,
                fontSize: 16,
                padding: "12px 32px",
                transition: "background 0.2s, color 0.2s",
                letterSpacing: 0.5,
            },
            containedPrimary: {
                color: theme.palette.common.white,
                background: theme.palette.primary.main,
                '&:hover': {
                    background: theme.palette.primary.light,
                },
            },
        },
    },
    MuiTextField: {
        styleOverrides: {
            root: {
                borderRadius: 12,
                background: theme.palette.background.paper,
                fontWeight: 500,
            },
        },
    },
    MuiInputBase: {
        styleOverrides: {
            root: {
                borderRadius: 12,
                fontWeight: 500,
                background: theme.palette.background.paper,
            },
        },
    },
    MuiPaper: {
        styleOverrides: {
            root: {
                borderRadius: 20,
                background: theme.palette.background.paper,
            },
        },
    },
    MuiDrawer: {
        styleOverrides: {
            paper: {
                borderRadius: 20,
                background: theme.palette.background.paper,
            },
        },
    },
    MuiListItem: {
        styleOverrides: {
            root: {
                borderRadius: 12,
                margin: "4px 0",
            },
        },
    },
    MuiTable: {
        styleOverrides: {
            root: {
                borderRadius: 16,
            },
        },
    },
    MuiTableCell: {
        styleOverrides: {
            root: {
                fontWeight: 500,
                fontSize: 15,
                borderBottom: `1px solid ${theme.palette.divider}`,
            },
            head: {
                fontWeight: 700,
                fontSize: 16,
                background: theme.palette.background.default,
            },
        },
    },
    MuiSwitch: {
        styleOverrides: {
            root: {
                borderRadius: 20,
            },
        },
    },
    MuiDialog: {
        styleOverrides: {
            paper: {
                borderRadius: 20,
            },
        },
    },
    MuiSnackbarContent: {
        styleOverrides: {
            root: {
                borderRadius: 12,
                fontWeight: 600,
                fontSize: 15,
            },
        },
    },
});

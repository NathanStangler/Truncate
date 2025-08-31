import { NavLink } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import DarkMode from "@mui/icons-material/DarkMode";
import LightMode from "@mui/icons-material/LightMode";
import MenuIcon from "@mui/icons-material/Menu";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import { useEffect, useState } from "react";
import { getUserRole } from "../api/api";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme/ThemeContext";

interface NavLinkItem {
    label: string;
    to: string;
}

const Navigation: React.FC = () => {
    const { token } = useAuth();
    const { darkMode, toggleTheme } = useTheme();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [role, setRole] = useState<string | null>(null);

    const navLinks: NavLinkItem[] = token ? [
        { label: "Home", to: "/" },
        { label: "Dashboard", to: "/dashboard" },
        { label: "Create", to: "/create" },
        ...(role === "admin" ? [
            { label: "Management", to: "/management" }
        ] : []),
        { label: "Logout", to: "/logout" }
    ] : [
        { label: "Home", to: "/" },
        { label: "Login", to: "/login" }
    ];

    useEffect(() => {
        async function fetchRole() {
            if (token) {
                try {
                    const userInfo = await getUserRole();
                    setRole(userInfo);
                } catch {
                    setRole(null);
                }
            } else {
                setRole(null);
            }
        }
        fetchRole();
    }, [token]);

    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static" sx={{ borderRadius: 0 }}>
                <Toolbar>
                    <Typography variant="h3" sx={{ mr: 4, color: 'primary.main' }}>
                        Truncate
                    </Typography>
                    <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}>
                        <Stack direction="row" spacing={2}>
                            {navLinks.map((link, idx) => (
                                <Button
                                    key={idx}
                                    color="primary"
                                    component={NavLink}
                                    to={link.to}
                                    end
                                    sx={{
                                        px: 3,
                                        py: 1,
                                        boxShadow: 'none',
                                        textTransform: 'none',
                                        color: 'primary.main',
                                        transition: 'background 0.2s, color 0.2s',
                                        '&.active': {
                                            backgroundColor: 'primary.light',
                                            color: 'white',
                                        },
                                        '&:hover': {
                                            backgroundColor: 'primary.light',
                                            color: 'white',
                                        }
                                    }}>
                                    {link.label}
                                </Button>
                            ))}
                        </Stack>
                    </Box>
                    <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
                        <IconButton
                            color="primary"
                            edge="start"
                            onClick={() => setDrawerOpen(true)}
                            sx={{ mr: 2 }}>
                            <MenuIcon />
                        </IconButton>
                    </Box>
                    <IconButton color="primary" sx={{ ml: 'auto' }} onClick={toggleTheme}>
                        {darkMode ? <DarkMode /> : <LightMode />}
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Drawer
                anchor="left"
                slotProps={{ paper: { sx: { borderRadius: '0 20px 20px 0' } } }}
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}>
                <Typography variant="h4" sx={{ p: 3, color: 'primary.main' }}>
                    Navigation
                </Typography>
                <Box
                    onClick={() => setDrawerOpen(false)}
                    onKeyDown={() => setDrawerOpen(false)}>
                    <List>
                        {navLinks.map((link, idx) =>
                            <ListItem key={idx} disablePadding>
                                <ListItemButton
                                    component={NavLink}
                                    to={link.to}
                                    sx={{
                                        borderRadius: 1,
                                        mx: 2,
                                        color: 'primary.main',
                                        '&.active': {
                                            backgroundColor: 'primary.light',
                                            color: 'white'
                                        }
                                    }}>
                                    <ListItemText primary={link.label} />
                                </ListItemButton>
                            </ListItem>
                        )}
                    </List>
                </Box>
            </Drawer>
        </Box>
    );
};

export default Navigation;
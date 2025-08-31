import React, { useState } from "react";
import { Box, Button, Paper, Typography, TextField, InputAdornment } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const Landing: React.FC = () => {
    const [url, setUrl] = useState("");
    const navigate = useNavigate();
    const { token } = useAuth();

    const handleShorten = () => {
        if (!url) return;
        sessionStorage.setItem('pending_original', url.startsWith('http') ? url : `https://${url}`);
        navigate(token ? '/create' : '/login');
    }

    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            width: '100%',
        }}>
            <Paper
                sx={{
                    width: { xs: '95%', sm: '80%', md: '70%' },
                    p: { xs: 3, sm: 6 },
                    borderRadius: 5,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6
                }}>
                <Box sx={{ textAlign: 'center', width: '100%' }}>
                    <Typography variant="h1" sx={{ color: 'primary.main', mb: 2 }}>
                        Truncate
                    </Typography>
                    <Typography variant="h5" color="text.secondary" sx={{ mb: 4 }}>
                        Create short URLs. Track redirects, geolocation, and device analytics.
                    </Typography>
                    <Paper sx={{
                        p: { xs: 2, sm: 3 },
                        borderRadius: 4,
                        display: 'flex',
                        gap: 2,
                        alignItems: 'center',
                        bgcolor: 'background.default',
                        maxWidth: 600,
                        mx: 'auto',
                    }}>
                        <TextField
                            fullWidth
                            placeholder="Paste long URL"
                            variant="outlined"
                            size="medium"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start" sx={{ display: { xs: 'none', sm: 'flex' } }}>https://</InputAdornment>
                                    )
                                }
                            }} />
                        <Button variant="contained" color="primary" size="large" onClick={handleShorten} disabled={!url} sx={{ borderRadius: 4 }}>
                            Shorten
                        </Button>
                    </Paper>
                </Box>
                <Box sx={{ width: '100%', display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Paper sx={{ flex: 1, p: 3, borderRadius: 2, bgcolor: 'background.default' }}>
                        <Typography variant="h6">Custom Domain</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Create links using your own domain.</Typography>
                    </Paper>
                    <Paper sx={{ flex: 1, p: 3, borderRadius: 2, bgcolor: 'background.default' }}>
                        <Typography variant="h6">Analytics</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Track geolocation, device, and time-based analytics for every link.</Typography>
                    </Paper>
                </Box>
            </Paper>
        </Box>
    );
};

export default Landing;

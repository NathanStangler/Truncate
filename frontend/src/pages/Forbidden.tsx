import { Box, Paper, Typography } from "@mui/material";

const Forbidden: React.FC = () => {
    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            width: '100%',
        }}>
            <Paper sx={{ width: "80%", p: 5 }}>
                <Typography variant="h4" textAlign="center" mb={2} color="primary.main">
                    403 - Forbidden
                </Typography>
                <Typography variant="body1" textAlign="center">
                    You do not have permission to access this page.
                </Typography>
            </Paper>
        </Box>
    );
};

export default Forbidden;
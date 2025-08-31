import React, { useState } from 'react';
import { Box, Tabs, Tab, Typography, Paper, Avatar } from '@mui/material';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import UrlManagement from './UrlManagement';
import UserManagement from './UserManagement';

const Management: React.FC = () => {
    const [value, setValue] = useState(0);

    const handleChange = (_: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    return (
        <Paper
            sx={{
                p: { xs: 3, sm: 6 },
                borderRadius: 5,
                my: 5,
                mx: { xs: 2, sm: 3, md: 4 },
            }}>

            <Box display="flex" alignItems="center" gap={2} mb={4}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}><SupervisorAccountIcon /></Avatar>
                <Box>
                    <Typography variant="h3" color="primary.main">Management</Typography>
                    <Typography variant="body1" color="text.secondary">Administer Users and URLs</Typography>
                </Box>
            </Box>
            <Tabs value={value} onChange={handleChange} sx={{ mb: 2 }}>
                <Tab label="URL Management" />
                <Tab label="User Management" />
            </Tabs>
            <Box hidden={value !== 0}>
                {value === 0 && <UrlManagement />}
            </Box>
            <Box hidden={value !== 1}>
                {value === 1 && <UserManagement />}
            </Box>
        </Paper>
    );
};

export default Management;
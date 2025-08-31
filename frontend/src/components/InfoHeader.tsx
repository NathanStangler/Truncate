import React, { useState } from 'react';
import { Box, Typography, Divider, Link, Avatar, Button } from '@mui/material';
import BarChartIcon from '@mui/icons-material/BarChart';
import ConfirmDialog from './ConfirmDialog';
import { URL } from '../models/url';
import { deleteURL } from '../api/api';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';

interface InfoHeaderProps {
    url: URL;
}

const InfoHeader: React.FC<InfoHeaderProps> = ({ url }) => {
    const [confirm, setConfirm] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();

    const handleConfirmDelete = async () => {
        setConfirm(false);
        if (!url.id) return;
        setDeleting(true);
        try {
            await deleteURL(url.id);
            navigate('/');
        } catch {
            enqueueSnackbar('Failed to delete URL', { variant: 'error' });
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Box>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}><BarChartIcon /></Avatar>
                    <Box>
                        <Typography variant="h3" color="primary.main">Analytics</Typography>
                        <Typography variant="body1" color="text.secondary">Monitor and analyze URL visits</Typography>
                    </Box>
                </Box>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" mb={2}>
                <Box display="flex" flexWrap="wrap" gap={4} sx={{ wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                    <Box>
                        <Typography variant="h6" color="text.secondary">Short URL</Typography>
                        <Link href={url.short} underline="hover" color="primary">
                            {url.short}
                        </Link>
                    </Box>
                    <Box>
                        <Typography variant="h6" color="text.secondary">Original URL</Typography>
                        <Link href={url.original} underline="hover" color="primary">
                            {url.original}
                        </Link>
                    </Box>
                    <Box>
                        <Typography variant="h6" color="text.secondary">Created</Typography>
                        <Typography variant="body1" color="primary">
                            {new Date(url.created).toLocaleString()}
                        </Typography>
                    </Box>
                </Box>
                <Button
                    variant="contained"
                    color="error"
                    onClick={() => setConfirm(true)}
                    disabled={deleting}
                    sx={{ px: 2 }}>
                    {deleting ? "Deleting..." : "Delete URL"}
                </Button>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <ConfirmDialog
                open={confirm}
                title="Delete URL?"
                description="Are you sure you want to delete this URL? This action cannot be undone."
                confirmText="Delete"
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirm(false)} />
        </Box>
    );
};

export default InfoHeader;

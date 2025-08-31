import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { deleteURL, editURL, getAllURLs } from '../api/api';
import ConfirmDialog from '../components/ConfirmDialog';
import {
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    TextField,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
    Box,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { URL } from '../models/url';

const UrlManagement: React.FC = () => {
    const [links, setLinks] = useState<URL[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [edit, setEdit] = useState({
        open: false,
        id: null as number | null,
        userId: '',
        short: '',
        original: ''
    });
    const [confirm, setConfirm] = useState<{
        open: boolean;
        id: number | null;
        title: string;
        description?: string;
        onConfirm: () => void;
    } | null>(null);
    const [filter, setFilter] = useState({ user: '', original: '', short: '' });
    const { enqueueSnackbar } = useSnackbar();

    const fetchLinks = useCallback(async () => {
        setLoading(true);
        try {
            const urls = await getAllURLs(filter);
            setLinks(urls);
        } catch {
            enqueueSnackbar('Failed to fetch links.', { variant: 'error' });
        } finally {
            setLoading(false);
        }
    }, [filter, enqueueSnackbar]);

    useEffect(() => {
        fetchLinks();
    }, [fetchLinks]);

    const handleDeleteLink = useCallback((id: number) => {
        setConfirm({
            open: true,
            id,
            title: 'Delete Link?',
            description: `Are you sure you want to delete link ${id}? This action cannot be undone.`,
            onConfirm: async () => {
                setConfirm((prev) => prev ? { ...prev, open: false } : prev);
                setLoading(true);
                try {
                    await deleteURL(id);
                    enqueueSnackbar('Link deleted.', { variant: 'success' });
                    fetchLinks();
                } catch {
                    enqueueSnackbar('Failed to delete link.', { variant: 'error' });
                } finally {
                    setLoading(false);
                }
            },
        });
    }, [fetchLinks, enqueueSnackbar]);

    const handleEditLink = (id: number, user_id: string, short: string, original: string) => {
        setEdit({
            open: true,
            id,
            userId: user_id,
            short,
            original
        });
    };

    const handleEditLinkSave = useCallback(async () => {
        if (edit.id !== null) {
            setLoading(true);
            try {
                await editURL(edit.id, edit.userId, edit.short, edit.original);
                enqueueSnackbar('Link updated.', { variant: 'success' });
                fetchLinks();
            } catch {
                enqueueSnackbar('Failed to update link.', { variant: 'error' });
            } finally {
                setLoading(false);
            }
        }
        setEdit({ ...edit, open: false });
    }, [edit, fetchLinks, enqueueSnackbar]);

    const filteredLinks = useMemo(() =>
        links.filter(link =>
            (!filter.user || link.user_id?.toString().includes(filter.user) || link.email?.includes(filter.user)) &&
            (!filter.original || link.original?.includes(filter.original)) &&
            (!filter.short || link.short?.includes(filter.short))
        ),
        [links, filter]
    );

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                <TextField label="ID or Email" value={filter.user} onChange={e => setFilter({ ...filter, user: e.target.value })} />
                <TextField label="Original" value={filter.original} onChange={e => setFilter({ ...filter, original: e.target.value })} />
                <TextField label="Short" value={filter.short} onChange={e => setFilter({ ...filter, short: e.target.value })} />
            </Box>
            <TableContainer component={Paper}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>User ID</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Original</TableCell>
                            <TableCell>Short</TableCell>
                            <TableCell>Created</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredLinks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    <Typography variant="body2" color="text.secondary">
                                        {loading ? 'Loading links...' : 'No links found.'}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredLinks.map((link) => (
                                <TableRow key={link.id} hover>
                                    <TableCell>{link.user_id}</TableCell>
                                    <TableCell>{link.email}</TableCell>
                                    <TableCell>{link.original}</TableCell>
                                    <TableCell>{link.short}</TableCell>
                                    <TableCell>{link.created}</TableCell>
                                    <TableCell>
                                        <Button color="error" onClick={() => handleDeleteLink(link.id)} disabled={loading} size="small" variant="outlined">
                                            Delete
                                        </Button>
                                        <Button color="primary" onClick={() => handleEditLink(link.id, link.user_id, link.short, link.original)} disabled={loading} size="small" variant="outlined" sx={{ ml: 1 }}>
                                            Edit
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <Dialog open={edit.open} onClose={() => setEdit({ ...edit, open: false })}>
                <DialogTitle>Edit Link</DialogTitle>
                <DialogContent>
                    <TextField
                        label="User ID"
                        value={edit.userId}
                        onChange={e => setEdit({ ...edit, userId: e.target.value })}
                        fullWidth
                        sx={{ mb: 2 }} />
                    <TextField
                        label="Short URL"
                        value={edit.short}
                        onChange={e => setEdit({ ...edit, short: e.target.value })}
                        fullWidth
                        sx={{ mb: 2 }} />
                    <TextField
                        label="Original URL"
                        value={edit.original}
                        onChange={e => setEdit({ ...edit, original: e.target.value })}
                        fullWidth />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEdit({ ...edit, open: false })} disabled={loading}>Cancel</Button>
                    <Button onClick={handleEditLinkSave} disabled={loading}>Save</Button>
                </DialogActions>
            </Dialog>
            {confirm && (
                <ConfirmDialog
                    open={confirm.open}
                    title={confirm.title}
                    description={confirm.description}
                    confirmText="Delete"
                    onConfirm={confirm.onConfirm}
                    onCancel={() => setConfirm((prev) => prev ? { ...prev, open: false } : prev)} />
            )}
        </Box>
    );
};

export default UrlManagement;

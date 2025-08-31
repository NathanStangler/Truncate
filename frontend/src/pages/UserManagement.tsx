import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Switch,
    TextField,
    Typography,
    Box,
} from '@mui/material';
import { getAllUsers, banUser, deleteUser } from '../api/api';
import ConfirmDialog from '../components/ConfirmDialog';
import { useSnackbar } from 'notistack';
import { User } from '../models/user';

const UserManagement: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [filter, setFilter] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [confirm, setConfirm] = useState<{
        open: boolean;
        title: string;
        description?: string;
        confirmText?: string;
        onConfirm: () => void;
    } | null>(null);
    const { enqueueSnackbar } = useSnackbar();

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const users = await getAllUsers();
            setUsers(users);
        } catch {
            enqueueSnackbar('Failed to fetch users.', { variant: 'error' });
        } finally {
            setLoading(false);
        }
    }, [enqueueSnackbar]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleBanToggle = useCallback((id: string, banned: boolean) => {
        setConfirm({
            open: true,
            title: !banned ? 'Ban User?' : 'Unban User?',
            description: `Are you sure you want to ${!banned ? 'ban' : 'unban'} user ${id}?`,
            confirmText: !banned ? 'Ban' : 'Unban',
            onConfirm: async () => {
                setConfirm((prev) => prev ? { ...prev, open: false } : prev);
                setLoading(true);
                try {
                    await banUser(id, !banned);
                    enqueueSnackbar(`User ${id} has been ${!banned ? 'banned' : 'unbanned'}.`, { variant: 'success' });
                    fetchUsers();
                } catch {
                    enqueueSnackbar('Failed to update ban status.', { variant: 'error' });
                } finally {
                    setLoading(false);
                }
            },
        });
    }, [fetchUsers, enqueueSnackbar]);

    const handleDeleteUser = useCallback((id: string) => {
        setConfirm({
            open: true,
            title: 'Delete User?',
            description: `Are you sure you want to delete user ${id}? This action cannot be undone.`,
            confirmText: 'Delete',
            onConfirm: async () => {
                setConfirm((prev) => prev ? { ...prev, open: false } : prev);
                setLoading(true);
                try {
                    await deleteUser(id);
                    enqueueSnackbar(`User ${id} deleted.`, { variant: 'success' });
                    fetchUsers();
                } catch {
                    enqueueSnackbar('Failed to delete user.', { variant: 'error' });
                } finally {
                    setLoading(false);
                }
            },
        });
    }, [fetchUsers, enqueueSnackbar]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilter(e.target.value);
    };

    const filteredUsers = useMemo(() =>
        users.filter((user) =>
            user.id.toString().includes(filter) ||
            user.email.toLowerCase().includes(filter.toLowerCase())
        ), [users, filter]);

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <TextField
                label="ID or Email"
                value={filter}
                onChange={handleFilterChange}
                sx={{ mb: 2 }}
                disabled={loading} />
            <TableContainer component={Paper}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Banned</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredUsers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    <Typography variant="body2" color="text.secondary">
                                        {loading ? 'Loading users...' : 'No users found.'}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredUsers.map((user) => (
                                <TableRow
                                    key={user.id}
                                    hover>
                                    <TableCell>{user.id}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>{user.role}</TableCell>
                                    <TableCell>
                                        <Switch
                                            checked={user.banned}
                                            onChange={() => handleBanToggle(user.id, user.banned)}
                                            color="warning"
                                            disabled={loading} />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Button
                                            color="error"
                                            onClick={() => handleDeleteUser(user.id)}
                                            disabled={loading}
                                            size="small"
                                            variant="outlined">
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            {confirm && (
                <ConfirmDialog
                    open={confirm.open}
                    title={confirm.title}
                    description={confirm.description}
                    confirmText={confirm.confirmText}
                    onConfirm={confirm.onConfirm}
                    onCancel={() => setConfirm((prev) => prev ? { ...prev, open: false } : prev)} />
            )}
        </Box>
    );
};

export default UserManagement;

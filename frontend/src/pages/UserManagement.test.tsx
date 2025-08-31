import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom'
import UserManagement from './UserManagement';
import { getAllUsers, banUser, deleteUser } from '../api/api';
import { SnackbarProvider } from 'notistack';
import { vi, describe, beforeEach, it, expect, Mock } from 'vitest';

vi.mock('../api/api', () => ({
    getAllUsers: vi.fn(),
    banUser: vi.fn(),
    deleteUser: vi.fn(),
}));

const users = [
    { id: '1', email: 'user1@test.com', role: 'admin', banned: false },
    { id: '2', email: 'user2@test.com', role: 'user', banned: true },
];

function renderer() {
    return render(
        <SnackbarProvider>
            <UserManagement />
        </SnackbarProvider>
    );
}

describe('UserManagement', () => {
    beforeEach(() => {
        (getAllUsers as Mock).mockResolvedValue(users);
        vi.clearAllMocks();
    });

    it('should render search filter', async () => {
        await act(async () => {
            renderer();
        });
        expect(screen.getByLabelText("ID or Email")).toBeInTheDocument();
    });

    it('should render the table', async () => {
        await act(async () => {
            renderer();
        });
        expect(screen.getByText("ID")).toBeInTheDocument();
        expect(screen.getByText("Email")).toBeInTheDocument();
        expect(screen.getByText("Role")).toBeInTheDocument();
        expect(screen.getByText("Banned")).toBeInTheDocument();
        expect(await screen.findByText('user1@test.com')).toBeInTheDocument();
        expect(screen.getByText('user2@test.com')).toBeInTheDocument();
    });

    it('should render loading message', async () => {
        (getAllUsers as Mock).mockImplementation(() => new Promise(() => { }));
        await act(async () => {
            renderer();
        });
        expect(screen.getByText('Loading users...')).toBeInTheDocument();
    });

    it('should filter users by id or email', async () => {
        await act(async () => {
            renderer();
        });
        await screen.findByText('user1@test.com');
        act(() => {
            fireEvent.change(screen.getByLabelText("ID or Email"), { target: { value: 'user2' } });
        });
        expect(screen.queryByText('user1@test.com')).not.toBeInTheDocument();
        expect(screen.getByText('user2@test.com')).toBeInTheDocument();
    });

    it('should render no users found', async () => {
        (getAllUsers as Mock).mockResolvedValue([]);
        await act(async () => {
            renderer();
        });
        expect(await screen.findByText("No users found.")).toBeInTheDocument();
    });

    it('should ban user', async () => {
        (banUser as Mock).mockResolvedValue({});
        await act(async () => {
            renderer();
        });
        await screen.findByText('user1@test.com');
        fireEvent.click(screen.getAllByRole('switch')[0]);
        await screen.findByText('Ban User?');
        fireEvent.click(screen.getByText('Ban'));
        await waitFor(() => {
            expect(banUser).toHaveBeenCalledWith('1', true);
        });
    });

    it('should delete user', async () => {
        (deleteUser as Mock).mockResolvedValue({});
        await act(async () => {
            renderer();
        });
        await screen.findByText('user1@test.com');
        fireEvent.click(screen.getAllByText('Delete')[0]);
        await screen.findByText('Delete User?');
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
        await waitFor(() => {
            expect(deleteUser).toHaveBeenCalledWith('1');
        });
    });
});
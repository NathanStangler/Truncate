import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom'
import UrlManagement from './UrlManagement';
import { SnackbarProvider } from 'notistack';
import { getAllURLs, editURL } from '../api/api';
import { describe, it, beforeEach, vi, expect, Mock } from 'vitest';

vi.mock('../api/api', () => ({
    getAllURLs: vi.fn(),
    deleteURL: vi.fn(),
    editURL: vi.fn(),
}));

const urls = [
    { id: 1, email: "user1@test.com", short: "AAAAAA", original: "http://test1.com", user_id: "user1", created: "08-30-2025" },
    { id: 2, email: "user2@test.com", short: "BBBBBB", original: "http://test2.com", user_id: "user2", created: "08-30-2025" },
];

function renderer() {
    return render(
        <SnackbarProvider>
            <UrlManagement />
        </SnackbarProvider>
    );
}

describe('UrlManagement', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        (getAllURLs as Mock).mockResolvedValue(urls);
    });

    it('should render search filters', async () => {
        await act(async () => {
            renderer();
        });
        expect(screen.getByLabelText('ID or Email')).toBeInTheDocument();
        expect(screen.getByLabelText('Original')).toBeInTheDocument();
        expect(screen.getByLabelText('Short')).toBeInTheDocument();
    });

    it('should render the table', async () => {
        await act(async () => {
            renderer();
        });
        expect(screen.getByText('User ID')).toBeInTheDocument();
        expect(screen.getByText('Email')).toBeInTheDocument();
        expect(screen.getAllByText('Original')).toHaveLength(3);
        expect(screen.getAllByText('Short')).toHaveLength(3);
        expect(screen.getByText('Created')).toBeInTheDocument();
        expect(screen.getByText('Actions')).toBeInTheDocument();
        expect(await screen.findByText(urls[0].user_id)).toBeInTheDocument();
        expect(screen.getByText(urls[0].email)).toBeInTheDocument();
        expect(screen.getByText(urls[0].original)).toBeInTheDocument();
        expect(screen.getByText(urls[0].short)).toBeInTheDocument();
        expect(screen.getAllByText(urls[0].created)).toHaveLength(2);
    });

    it('should render loading message', async () => {
        (getAllURLs as Mock).mockResolvedValue(new Promise(() => {}));
        await act(async () => {
            renderer();
        });
        expect(screen.getByText('Loading links...')).toBeInTheDocument();
    });

    it('should filter urls by user_id or email', async () => {
        await act(async () => {
            renderer();
        });
        await screen.findByText('user1');
        await act(async () => {
            fireEvent.change(screen.getByLabelText("ID or Email"), { target: { value: 'user2' } });
        });
        expect(screen.queryByText('user1')).not.toBeInTheDocument();
        expect(screen.getByText('user2')).toBeInTheDocument();
    });

    it('should render no links found', async () => {
        (getAllURLs as Mock).mockResolvedValue([]);
        await act(async () => {
            renderer();
        });
        expect(await screen.findByText("No links found.")).toBeInTheDocument();
    });

    it('should open edit dialog and save changes', async () => {
        (editURL as Mock).mockResolvedValue({});
        await act(async () => {
            renderer();
        });
        await screen.findAllByText('Edit');
        fireEvent.click(screen.getAllByText('Edit')[0]);
        expect(screen.getByText("Edit Link")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("User ID"), { target: { value: 'user2' } });
        fireEvent.click(screen.getByText('Save'));
        await waitFor(() => {
            expect(editURL).toHaveBeenCalledWith(1, 'user2', 'AAAAAA', 'http://test1.com');
        });
    });
});
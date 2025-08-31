import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom'
import InfoHeader from './InfoHeader';
import { URL } from '../models/url';
import { deleteURL } from '../api/api';

vi.mock('../api/api', () => ({
    deleteURL: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
    useNavigate: () => vi.fn(),
}));

const url: URL = {
    id: 1,
    email: 'email@test.com',
    short: 'AAAAAA',
    original: 'http://test.com',
    user_id: '2',
    created: new Date().toLocaleString(),
};

describe('InfoHeader', () => {
    it('should render page title', () => {
        render(<InfoHeader url={url} />);
        expect(screen.getByText('Analytics')).toBeInTheDocument();
        expect(screen.getByText('Monitor and analyze URL visits')).toBeInTheDocument();
    });

    it('should render URL info', () => {
        render(<InfoHeader url={url} />);
        expect(screen.getByText('Short URL')).toBeInTheDocument();
        expect(screen.getByText('Original URL')).toBeInTheDocument();
        expect(screen.getByText('Created')).toBeInTheDocument();
        expect(screen.getByText(url.short)).toBeInTheDocument();
        expect(screen.getByText(url.original)).toBeInTheDocument();
        expect(screen.getByText(url.created)).toBeInTheDocument();
    });

    it('should render delete confirmation dialog', () => {
        render(<InfoHeader url={url} />);
        fireEvent.click(screen.getByText('Delete URL'));
        expect(screen.getByText('Delete URL?')).toBeInTheDocument();
        expect(screen.getByText('Are you sure you want to delete this URL? This action cannot be undone.')).toBeInTheDocument();
    });

    it('should delete URL', async () => {
        render(<InfoHeader url={url} />);
        await act(async () => fireEvent.click(screen.getByText('Delete URL')));
        await act(async () => fireEvent.click(screen.getByText('Delete')));
        expect(deleteURL).toHaveBeenCalledWith(1);
    });
});
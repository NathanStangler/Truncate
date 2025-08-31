import { act, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom'
import InfoCard from './InfoCard';
import { getStat } from '../api/api';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';
import { VisitStat } from '../models/visit';

vi.mock('../api/api', () => ({
    getStat: vi.fn(),
}));

const section = {
    stat: VisitStat.Country,
    icon: <div data-testid="icon" />,
    label: 'Test Label',
};

describe('InfoCard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should not call getStat if urlId is undefined', async () => {
        await act(async () => {
            render(<InfoCard section={section} urlId={undefined} />);
        });
        expect(getStat).not.toHaveBeenCalled();
    });

    it('should call getStat with params', async () => {
        (getStat as Mock).mockResolvedValue({ items: [], total: 0 });
        await act(async () => {
            render(<InfoCard section={section} urlId="1" />);
        });
        expect(getStat).toHaveBeenCalledWith(VisitStat.Country, {
            id: 1,
            offset: 0,
            amount: 10,
        });
    });

    it('should call getStat with start and end', async () => {
        (getStat as Mock).mockResolvedValue({ items: [], total: 0 });
        await act(async () => {
            render(<InfoCard section={section} urlId="1" start="08-29-2025" end="08-29-2025" />);
        });
        expect(getStat).toHaveBeenCalledWith(VisitStat.Country, {
            id: 1,
            offset: 0,
            amount: 10,
            start: '08-29-2025',
            end: '08-29-2025',
        });
    });

    it('should render items and total', async () => {
        (getStat as Mock).mockResolvedValue({
            items: [{ key: 'USA', count: 5 }, { key: 'Canada', count: 3 }],
            total: 2,
        });
        await act(async () => {
            render(<InfoCard section={section} urlId="1" />);
        });
        await waitFor(() => {
            expect(screen.getByText('USA')).toBeInTheDocument();
            expect(screen.getByText('Canada')).toBeInTheDocument();
            expect(screen.getByText('5')).toBeInTheDocument();
            expect(screen.getByText('3')).toBeInTheDocument();
        });
    });

    it('should display No data when items is empty', async () => {
        (getStat as Mock).mockResolvedValue({ items: [], total: 0 });
        await act(async () => {
            render(<InfoCard section={section} urlId="1" />);
        });
        expect(screen.getByText('No data')).toBeInTheDocument();
    });
});
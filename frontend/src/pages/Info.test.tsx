import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom'
import Info from './Info';
import { SnackbarProvider } from 'notistack';
import { URL } from '../models/url';
import { getDaysStat, getUrlById } from '../api/api';

vi.mock('../api/api', () => ({
    getUrlById: vi.fn(),
    getDaysStat: vi.fn(),
}));

vi.mock('react-router-dom', async () => ({
    useParams: vi.fn().mockReturnValue({ urlId: '1' }),
    useNavigate: vi.fn().mockReturnValue(vi.fn()),
}));

vi.mock('../components/InfoHeader', () => ({
    default: () => <div>InfoHeader</div>,
}));

vi.mock('../components/TimeframeSelector', () => ({
    default: () => <div>TimeframeSelector</div>,
}));

vi.mock('../components/VisitsChart', () => ({
    default: () => <div>VisitsChart</div>,
}));

vi.mock('../components/InfoCard', () => ({
    default: ({ section }: { section: { stat: string } }) => <div>InfoCard - {section.stat}</div>,
}));

const url: URL = {
    id: 1,
    email: 'email@test.com',
    short: 'AAAAAA',
    original: 'http://test.com',
    user_id: '2',
    created: new Date().toLocaleString(),
};

const stats = { days: [{ day: '08-30-2025', count: 10 }] };

function renderer() {
    return render(
        <SnackbarProvider>
            <Info />
        </SnackbarProvider>
    );
}

describe('Info', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        (getUrlById as Mock).mockResolvedValue(url);
        (getDaysStat as Mock).mockResolvedValue(stats);
    });

    it('should render InfoHeader', async () => {
        renderer();
        await waitFor(() => expect(screen.getByText("InfoHeader")).toBeInTheDocument());
    });

    it('should render timeframe selector', async () => {
        renderer();
        await waitFor(() => expect(screen.getByText("Select Timeframe")).toBeInTheDocument());
        expect(screen.getByText('TimeframeSelector')).toBeInTheDocument();
    });

    it('should render visits chart', async () => {
        renderer();
        await waitFor(() => expect(screen.getByText('VisitsChart')).toBeInTheDocument());
    });

    it('should render analytics', async () => {
        renderer();
        await waitFor(() => expect(screen.getByText("Analytics Breakdown")).toBeInTheDocument());
        expect(screen.getByText('InfoCard - referrer')).toBeInTheDocument();
        expect(screen.getByText('InfoCard - bot')).toBeInTheDocument();
        expect(screen.getByText('InfoCard - platform')).toBeInTheDocument();
    });

    it('should not render if url is null', async () => {
        (getUrlById as Mock).mockResolvedValue(null);
        renderer();
        await waitFor(() => expect(screen.queryByText('InfoHeader')).not.toBeInTheDocument());
    });
});
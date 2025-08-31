import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest';
import dayjs from 'dayjs';
import TimeframeSelector, { TimeframeType } from './TimeframeSelector';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

function renderer({ props }: { props: React.ComponentProps<typeof TimeframeSelector> }) {
    return render(
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TimeframeSelector {...props} />
        </LocalizationProvider>
    );
}

describe('TimeframeSelector', () => {
    const mockSetSelectedRange = vi.fn();

    const props = {
        selectedRange: { timeframe: 'all' as TimeframeType },
        setSelectedRange: mockSetSelectedRange
    };

    beforeEach(() => {
        mockSetSelectedRange.mockClear();
    });

    it('should render timeframe chips', () => {
        renderer({ props });
        expect(screen.getByText('All Time')).toBeInTheDocument();
        expect(screen.getByText('Past Week')).toBeInTheDocument();
        expect(screen.getByText('Past Month')).toBeInTheDocument();
        expect(screen.getByText('Custom Range')).toBeInTheDocument();
    });

    it('should set range to past week', () => {
        renderer({ props });
        fireEvent.click(screen.getByText('Past Week'));
        expect(mockSetSelectedRange).toHaveBeenCalledWith({
            timeframe: 'week',
            start: dayjs().subtract(7, 'day').startOf('day'),
            end: dayjs().endOf('day'),
        });
    });

    it('should set range to past month', () => {
        renderer({ props });
        fireEvent.click(screen.getByText('Past Month'));
        expect(mockSetSelectedRange).toHaveBeenCalledWith({
            timeframe: 'month',
            start: dayjs().subtract(1, 'month').startOf('day'),
            end: dayjs().endOf('day'),
        });
    });

    it('should set range to all time', () => {
        renderer({ props: { ...props, selectedRange: { timeframe: 'week' } } });
        fireEvent.click(screen.getByText('All Time'));
        expect(mockSetSelectedRange).toHaveBeenCalledWith({
            timeframe: 'all',
            start: undefined,
            end: undefined,
        });
    });

    it('should render dialog when Custom Range chip is clicked', () => {
        renderer({ props });
        fireEvent.click(screen.getByText('Custom Range'));
        expect(screen.getByText('Select Custom Date Range')).toBeInTheDocument();
        expect(screen.getByText('Apply')).toBeInTheDocument();
        expect(screen.getByText('Cancel')).toBeInTheDocument();
    });

    it('should set custom range when Apply is clicked', () => {
        const start = dayjs('08-29-2025');
        const end = dayjs('09-29-2025');
        renderer({ props: { ...props, selectedRange: { timeframe: 'custom', start, end } } });
        fireEvent.click(screen.getByText("Custom: 2025-08-29 to 2025-09-29"));
        fireEvent.click(screen.getByText('Apply'));
        expect(mockSetSelectedRange).toHaveBeenCalledWith({
            timeframe: 'custom',
            start: start.startOf('day'),
            end: end.endOf('day'),
        });
    });

    it('should render custom range label when timeframe is custom', () => {
        const start = dayjs('08-29-2025');
        const end = dayjs('09-29-2025');
        renderer({ props: { ...props, selectedRange: { timeframe: 'custom', start, end } } });
        expect(screen.getByText('Custom: 2025-08-29 to 2025-09-29')).toBeInTheDocument();
    });
});
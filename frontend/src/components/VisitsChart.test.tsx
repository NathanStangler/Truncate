import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom'
import VisitsChart from './VisitsChart';
import { describe, expect, it } from 'vitest';

describe('VisitsChart', () => {
    it('should render total visits and chart', () => {
        const data = {
            days: [
                { day: '08-30-2025', count: 5 },
                { day: '08-31-2025', count: 10 },
            ],
        };
        render(<VisitsChart data={data} />);
        expect(screen.getByText('Total Visits:')).toBeInTheDocument();
        expect(screen.getByText('15')).toBeInTheDocument();
        expect(screen.queryByText("No visit data for selected timeframe.")).not.toBeInTheDocument();
    });

    it('should render no visit data message when days is empty', () => {
        render(<VisitsChart data={{ days: [] }} />);
        expect(screen.getByText("No visit data for selected timeframe.")).toBeInTheDocument();
        expect(screen.getByText('Total Visits:')).toBeInTheDocument();
        expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should render no visit data message when data is null', () => {
        render(<VisitsChart data={null} />);
        expect(screen.getByText("No visit data for selected timeframe.")).toBeInTheDocument();
        expect(screen.getByText('Total Visits:')).toBeInTheDocument();
        expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should render no visit data message when days is undefined', () => {
        render(<VisitsChart data={{}} />);
        expect(screen.getByText("No visit data for selected timeframe.")).toBeInTheDocument();
        expect(screen.getByText('Total Visits:')).toBeInTheDocument();
        expect(screen.getByText('0')).toBeInTheDocument();
    });
});
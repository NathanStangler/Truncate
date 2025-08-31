import React from 'react';
import { Typography, Box, useTheme } from '@mui/material';
import BarChartIcon from '@mui/icons-material/BarChart';
import { LineChart } from '@mui/x-charts/LineChart';

interface DayCount {
    day: string;
    count: number;
}

interface VisitsChartProps {
    data: { days?: DayCount[] } | null;
}

const VisitsChart: React.FC<VisitsChartProps> = ({ data }) => {
    const theme = useTheme();
    const total = data?.days?.map((d: DayCount) => d.count).reduce((a, b) => a + b, 0) || 0;

    return (
        <Box>
            <Box display="flex" alignItems="center" gap={2} mb={2}>
                <BarChartIcon color="primary" fontSize='medium' />
                <Typography variant="h5">Visits</Typography>
            </Box>
            <Box>
                <Typography variant="subtitle2" color="text.secondary">Total Visits:</Typography>
                <Typography variant="h5">{total}</Typography>
            </Box>
            {data?.days && data.days.length > 0 ? (
                <LineChart
                    height={350}
                    xAxis={[{
                        data: data.days.map((d: DayCount) => d.day),
                        scaleType: 'point',
                        label: 'Day',
                        valueFormatter: (date: string) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    }]}
                    series={[{
                        data: data.days.map((d: DayCount) => d.count),
                        area: true,
                        label: 'Visits',
                        color: theme.palette.primary.main,
                    }]} />
            ) : (
                <Typography color="text.secondary" fontStyle="italic" mt={2}>No visit data for selected timeframe.</Typography>
            )}
        </Box>
    );
};

export default VisitsChart;

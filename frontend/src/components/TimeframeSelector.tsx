import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import { Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Box } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';

export type TimeframeType = 'all' | 'week' | 'month' | 'custom';

export interface TimeframeRange {
    timeframe: TimeframeType;
    start?: Dayjs | null;
    end?: Dayjs | null;
}

interface TimeframeSelectorProps {
    selectedRange: TimeframeRange;
    setSelectedRange: (range: TimeframeRange) => void;
}

const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({ selectedRange, setSelectedRange }) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [tempStart, setTempStart] = useState<Dayjs | null>(selectedRange.start ?? null);
    const [tempEnd, setTempEnd] = useState<Dayjs | null>(selectedRange.end ?? null);

    useEffect(() => {
        setTempStart(selectedRange.start ?? null);
        setTempEnd(selectedRange.end ?? null);
    }, [selectedRange.start, selectedRange.end]);

    const handleTimeframeChange = (type: TimeframeType) => {
        if (type === 'week') {
            setSelectedRange({
                timeframe: 'week',
                start: dayjs().subtract(7, 'day').startOf('day'),
                end: dayjs().endOf('day'),
            });
        } else if (type === 'month') {
            setSelectedRange({
                timeframe: 'month',
                start: dayjs().subtract(1, 'month').startOf('day'),
                end: dayjs().endOf('day'),
            });
        } else if (type === 'all') {
            setSelectedRange({ timeframe: 'all' });
        } else if (type === 'custom' && tempStart && tempEnd) {
            setSelectedRange({
                timeframe: 'custom',
                start: tempStart.startOf('day'),
                end: tempEnd.endOf('day'),
            });
        }
    };

    const handleOpenDialog = () => {
        setTempStart(selectedRange.start ?? null);
        setTempEnd(selectedRange.end ?? null);
        setDialogOpen(true);
    };

    const handleApply = () => {
        setSelectedRange({
            timeframe: 'custom',
            start: tempStart?.startOf('day') ?? null,
            end: tempEnd?.endOf('day') ?? null,
        });
        setDialogOpen(false);
    };

    return (
        <>
            <Box display="flex" flexWrap="wrap" gap={1}>
                <Chip
                    label="All Time"
                    onClick={() => handleTimeframeChange('all')}
                    variant={selectedRange.timeframe === 'all' ? 'filled' : 'outlined'} />
                <Chip
                    label="Past Week"
                    onClick={() => handleTimeframeChange('week')}
                    variant={selectedRange.timeframe === 'week' ? 'filled' : 'outlined'} />
                <Chip
                    label="Past Month"
                    onClick={() => handleTimeframeChange('month')}
                    variant={selectedRange.timeframe === 'month' ? 'filled' : 'outlined'} />
                <Chip
                    label={
                        selectedRange.timeframe === 'custom' && selectedRange.start && selectedRange.end
                            ? `Custom: ${selectedRange.start.format('YYYY-MM-DD')} to ${selectedRange.end.format('YYYY-MM-DD')}`
                            : 'Custom Range'
                    }
                    onClick={handleOpenDialog}
                    variant={selectedRange.timeframe === 'custom' ? 'filled' : 'outlined'} />
            </Box>
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
                <DialogTitle>Select Custom Date Range</DialogTitle>
                <DialogContent sx={{ display: 'flex', gap: 2 }}>
                    <DatePicker
                        label="Start Date"
                        value={tempStart}
                        onChange={setTempStart}
                        maxDate={tempEnd || undefined} />
                    <DatePicker
                        label="End Date"
                        value={tempEnd}
                        onChange={setTempEnd}
                        minDate={tempStart || undefined} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleApply}
                        disabled={!tempStart || !tempEnd}
                        variant="contained"
                        color="primary">
                        Apply
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default TimeframeSelector;

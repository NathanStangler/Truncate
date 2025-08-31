import React, { useState, useEffect } from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography, CircularProgress, Paper, Grid } from '@mui/material';
import BarChartIcon from '@mui/icons-material/BarChart';
import PublicIcon from '@mui/icons-material/Public';
import DevicesIcon from '@mui/icons-material/Devices';
import LanguageIcon from '@mui/icons-material/Language';
import LinkIcon from '@mui/icons-material/Link';
import TimeframeSelector, { TimeframeRange } from '../components/TimeframeSelector';
import InfoHeader from '../components/InfoHeader';
import VisitsChart from '../components/VisitsChart';
import InfoCard from '../components/InfoCard';
import { getDaysStat, getUrlById } from '../api/api';
import { VisitStat } from '../models/visit';
import { useSnackbar } from 'notistack';
import { URL } from '../models/url';

const STAT_SECTIONS = [
    { key: 'referrers', label: 'Referrers', icon: <LinkIcon color="warning" />, stat: VisitStat.Referrer },
    { key: 'bots', label: 'Bots', icon: <BarChartIcon color="error" />, stat: VisitStat.Bot },
    { key: 'platforms', label: 'Platforms', icon: <DevicesIcon color="success" />, stat: VisitStat.Platform },
    { key: 'oses', label: 'Operating Systems', icon: <DevicesIcon color="secondary" />, stat: VisitStat.OS },
    { key: 'engines', label: 'Engines', icon: <LanguageIcon color="info" />, stat: VisitStat.Engine },
    { key: 'browsers', label: 'Browsers', icon: <LanguageIcon color="secondary" />, stat: VisitStat.Browser },
    { key: 'continents', label: 'Continents', icon: <PublicIcon color="primary" />, stat: VisitStat.Continent },
    { key: 'countries', label: 'Countries', icon: <PublicIcon color="info" />, stat: VisitStat.Country },
    { key: 'regions', label: 'Regions', icon: <PublicIcon color="success" />, stat: VisitStat.RegionName },
    { key: 'cities', label: 'Cities', icon: <PublicIcon color="secondary" />, stat: VisitStat.City },
    { key: 'timezones', label: 'Timezones', icon: <LanguageIcon color="primary" />, stat: VisitStat.Timezone },
];

const Info: React.FC = () => {
    const { urlId } = useParams<string>();
    const [url, setUrl] = useState<URL | null>(null);
    const [analytics, setAnalytics] = useState<{ days: { day: string; count: number }[] } | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedRange, setSelectedRange] = useState<TimeframeRange>({ timeframe: 'all' });
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const start = selectedRange.start ? selectedRange.start.toISOString() : undefined;
    const end = selectedRange.end ? selectedRange.end.toISOString() : undefined;

    useEffect(() => {
        async function fetchData() {
            if (!urlId) return;
            setLoading(true);
            try {
                const url = await getUrlById(Number(urlId));
                if (!url || url === null) {
                    enqueueSnackbar('URL not found or invalid', { variant: 'error' });
                    navigate('/');
                    return;
                }
                const stats = await getDaysStat(Number(urlId), start, end);
                setUrl(url);
                setAnalytics(stats);
            } catch {
                enqueueSnackbar('Failed to fetch info', { variant: 'error' });
                navigate('/');
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [urlId, start, end, enqueueSnackbar, navigate]);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                <CircularProgress />
            </Box>
        );
    }
    if (!url) return null;

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Paper
                sx={{
                    p: { xs: 3, sm: 6 },
                    borderRadius: 5,
                    my: 5,
                    mx: { xs: 2, sm: 3, md: 4 },
                }}>
                <InfoHeader url={url} />
                <Paper sx={{ p: 3, mb: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: 'background.default' }}>
                    <Typography variant="h5" mb={2}>Select Timeframe</Typography>
                    <TimeframeSelector
                        selectedRange={selectedRange}
                        setSelectedRange={setSelectedRange} />
                </Paper>
                <Paper sx={{ flex: 1, p: 3, bgcolor: 'background.default', mb: 2 }}>
                    <VisitsChart data={analytics} />
                </Paper>
                <Box>
                    <Typography variant="h5" mb={2}>Analytics Breakdown</Typography>
                    <Grid container spacing={3}>
                        {STAT_SECTIONS.map(section => (
                            <Grid key={section.key} size={{ xs: 12, sm: 6, md: 4 }}>
                                <InfoCard
                                    section={section}
                                    urlId={urlId}
                                    start={start}
                                    end={end} />
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Paper>
        </LocalizationProvider>
    );
};

export default Info;
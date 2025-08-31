import { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Pagination,
    Stack,
    Paper,
    Button,
    Avatar,
    Grid,
    Skeleton
} from "@mui/material";
import { getUrls } from "../api/api";
import { TextField, InputAdornment } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useSnackbar } from "notistack";
import { URL } from "../models/url";
import UrlCard from "../components/UrlCard";
import AddIcon from '@mui/icons-material/Add';
import LinkIcon from '@mui/icons-material/Link';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../auth/AuthContext";

const AMOUNT = 12;

const Dashboard: React.FC = () => {
    const { id } = useAuth();
    const [urls, setUrls] = useState<URL[]>([]);
    const [offset, setOffset] = useState(0);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const { enqueueSnackbar } = useSnackbar();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUrls = async () => {
            setLoading(true);
            try {
                const { urls: data, total } = await getUrls(id, offset, AMOUNT, search);
                setUrls(data);
                setTotal(total);
            } catch {
                enqueueSnackbar("Failed to fetch URLs.", { variant: "error" });
            } finally {
                setLoading(false);
            }
        };
        fetchUrls();
    }, [id, offset, search, enqueueSnackbar]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setOffset(0);
            setSearch(searchInput);
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchInput]);

    return (
        <Paper
            sx={{
                p: { xs: 3, sm: 6 },
                borderRadius: 5,
                my: 5,
                mx: { xs: 2, sm: 3, md: 4 },
            }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
                <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}><LinkIcon /></Avatar>
                    <Box>
                        <Typography variant="h3" color="primary.main">Dashboard</Typography>
                        <Typography variant="body1" color="text.secondary">Your Shortened URLs</Typography>
                    </Box>
                </Box>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    size="medium"
                    sx={{
                        display: { xs: 'none', sm: 'flex' },
                        ml: 6
                    }}
                    onClick={() => navigate('/create')}>
                    Create Short URL
                </Button>
            </Box>

            <Box display="flex" alignItems="center" gap={2} mb={3}>
                <TextField
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                    placeholder="Search URLs"
                    variant="outlined"
                    size="medium"

                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon color="primary" />
                                </InputAdornment>
                            )
                        }
                    }} />
                <Box sx={{ ml: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary">Total URLs</Typography>
                    <Typography variant="h5">{total}</Typography>
                </Box>
            </Box>

            <Stack spacing={3} mb={4}>
                {loading ? (
                    <Grid container spacing={4} sx={{ justifyContent: 'center' }}>
                        {Array.from({ length: AMOUNT }).map((_, idx) => (
                            <Grid key={idx} size={{ xs: 12, md: 6, lg: 4 }} sx={{ display: 'flex', justifyContent: 'center' }}>
                                <Skeleton variant="rectangular" width='100%' height={150} sx={{ borderRadius: 3, bgcolor: 'background.default', }} />
                            </Grid>
                        ))}
                    </Grid>
                ) : urls.length === 0 ? (
                    <Typography variant="body1" color="text.secondary" align="center">
                        No URLs found.
                    </Typography>
                ) : (
                    <Grid container spacing={4} sx={{ justifyContent: 'center' }}>
                        {urls.map((url) => (
                            <Grid key={url.id} size={{ xs: 12, md: 6, lg: 4 }} sx={{ display: 'flex', justifyContent: 'center' }}>
                                <UrlCard url={url} />
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Stack>
            <Box
                sx={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'center',
                }}>
                <Pagination
                    count={Math.ceil(total / AMOUNT)}
                    page={Math.floor(offset / AMOUNT) + 1}
                    onChange={(_, value) => setOffset((value - 1) * AMOUNT)}
                    color="primary"
                    shape="rounded"
                    size="large" />
            </Box>
        </Paper>
    );
};

export default Dashboard;
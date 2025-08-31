import { FC } from "react";
import { Box, Typography, Avatar, Paper, IconButton, Link } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import BarChartIcon from "@mui/icons-material/BarChart";
import { NavLink } from "react-router-dom";
import { URL } from "../models/url";
import { useSnackbar } from "notistack";

interface UrlCardProps {
    url: URL;
}

const UrlCard: FC<UrlCardProps> = ({ url }) => {
    const { enqueueSnackbar } = useSnackbar();

    return (
        <Paper
            sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                py: 3,
                width: '100%',
                overflow: 'hidden',
                bgcolor: 'background.default',
                borderRadius: 3,
                border: theme => `1px solid ${theme.palette.divider}`,
                transition: "transform 0.2s",
                '&:hover': {
                    transform: 'translateY(-4px) scale(1.04)',
                    borderColor: 'primary.light',
                },
            }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 3, pb: 1, width: '100%' }}>
                <Avatar
                    src={`https://www.google.com/s2/favicons?sz=48&domain=${url.original}`}
                    alt="Favicon"
                    sx={{ width: 48, height: 48, borderRadius: 12 }}
                    variant="rounded" />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="h6" color="primary" sx={{ display: 'block', wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                        {url.short.replace(/^https?:\/\//, '')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                        {url.original}
                    </Typography>
                </Box>
                <IconButton
                    aria-label="Copy short link"
                    size="medium"
                    onClick={(e) => {
                        e.stopPropagation();
                        navigator.clipboard.writeText(url.short);
                        enqueueSnackbar("Short link copied!", { variant: "success" });
                    }}
                    sx={{ ml: 1, border: theme => `1px solid ${theme.palette.divider}`, '&:hover': { bgcolor: 'background.paper' } }}>
                    <ContentCopyIcon fontSize="small" />
                </IconButton>
            </Box>
            <Box sx={{ width: '100%', px: 3, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Link
                    href={url.short}
                    target="_blank"
                    rel="noopener noreferrer"
                    color="primary"
                    variant="body2"
                    underline="hover"
                    sx={{ wordBreak: "break-all", flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    onClick={e => e.stopPropagation()}>
                    <OpenInNewIcon fontSize="small" style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {url.short}
                </Link>
            </Box>
            <Box sx={{ width: '100%', px: 3, mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography color="text.secondary" variant="body2" sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center' }}>
                    <CalendarTodayIcon fontSize="small" style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {new Date(url.created).toLocaleDateString()}
                </Typography>
                <NavLink
                    to={`/info/${url.id}`}
                    style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <BarChartIcon color="primary" fontSize="small" style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    <Typography variant="body2" color="primary">
                        Info
                    </Typography>
                </NavLink>
            </Box>
        </Paper>
    );
};

export default UrlCard;

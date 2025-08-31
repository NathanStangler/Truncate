import React, { useState, useEffect } from 'react';
import { Card, CardContent, Box, Typography, Divider, List, ListItem, Pagination } from '@mui/material';
import { getStat } from '../api/api';
import { VisitStat } from '../models/visit';

interface Section {
    stat: VisitStat;
    icon: React.ReactNode;
    label: string;
}

interface InfoCardProps {
    section: Section;
    urlId: string | undefined;
    start?: string;
    end?: string;
    pageSize?: number;
}

const InfoCard: React.FC<InfoCardProps> = ({ section, urlId, start, end, pageSize = 10 }) => {
    const [items, setItems] = useState<{ key: string; count: number }[]>([]);
    const [total, setTotal] = useState<number>(0);
    const [page, setPage] = useState<number>(1);

    useEffect(() => {
        async function fetchData() {
            if (!urlId) return;
            const params: Record<string, string | number> = {
                id: Number(urlId),
                offset: (page - 1) * pageSize,
                amount: pageSize,
            };
            if (start && end) {
                params.start = start;
                params.end = end;
            }

            const stat = await getStat(section.stat, params);
            setItems(stat.items);
            setTotal(stat.total);
        }
        fetchData();
    }, [urlId, page, start, end, section.stat, pageSize]);

    return (
        <Card sx={{ bgcolor: 'background.default', height: 400 }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
                <Box display="flex" alignItems="center" gap={1}>
                    {section.icon}
                    <Typography variant="h6">{section.label}</Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                {items.length === 0 ? (
                    <Typography color="text.secondary" fontStyle="italic">No data</Typography>
                ) : (
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <Box sx={{ flex: 1, overflowY: 'auto' }}>
                            <List dense>
                                {items.map(({ key, count }) => (
                                    <ListItem key={key} sx={{
                                        mb: 1,
                                        borderRadius: 2,
                                        bgcolor: 'background.paper',
                                        alignItems: 'center',
                                        py: 1,
                                    }}>
                                        <Typography variant="h6" color="text.primary" sx={{ flex: 1 }}>
                                            {key}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {count}
                                        </Typography>
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                        <Box display="flex" justifyContent="center" mt={2}>
                            <Pagination
                                count={Math.max(Math.ceil(total / pageSize), 1)}
                                page={page}
                                onChange={(_, value) => setPage(value)}
                                color="primary"
                                size="small" />
                        </Box>
                    </Box>
                )}
            </CardContent>
        </Card>
    );
};

export default InfoCard;

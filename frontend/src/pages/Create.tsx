import React, { useState, useEffect } from "react";
import { Box, Paper, Typography, TextField, Button, IconButton } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useSnackbar } from "notistack";
import { createUrl } from "../api/api";
import { Formik, Form } from "formik";
import * as Yup from "yup";

const Create: React.FC = () => {
    const [short, setShort] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const { enqueueSnackbar } = useSnackbar();
    const pending = sessionStorage.getItem('pending_original');

    useEffect(() => {
        if (pending) {
            sessionStorage.removeItem('pending_original');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleShorten = async (values: { original: string }) => {
        setLoading(true);
        setError(null);
        setShort(null);
        try {
            const short = await createUrl(values.original);
            setShort(short);
        } catch {
            setError("Failed to shorten URL");
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = async () => {
        if (short) {
            await navigator.clipboard.writeText(short);
            enqueueSnackbar("Copied to clipboard!", { variant: "success" });
        }
    };

    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            width: '100%',
        }}>
            <Paper
                sx={{
                    width: { xs: '95%', sm: '80%', md: '60%' },
                    p: { xs: 3, sm: 6 },
                    borderRadius: 5,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 5,
                }}>
                <Typography variant="h2" sx={{ color: 'primary.main', mb: 1 }}>
                    Create Short URL
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 2, textAlign: 'center' }}>
                    Paste your long URL below and get a short, trackable link instantly.
                </Typography>
                <Formik
                    initialValues={{ original: pending || "" }}
                    validationSchema={Yup.object({
                        original: Yup.string().url("Enter a valid URL").required("URL is required")
                    })}
                    onSubmit={handleShorten}>
                    {({ values, handleChange, errors, touched }) => (
                        <Form style={{ width: '100%' }}>
                            <TextField
                                fullWidth
                                name="original"
                                placeholder="Paste long URL here"
                                variant="outlined"
                                value={values.original}
                                onChange={handleChange}
                                error={touched.original && Boolean(errors.original)}
                                helperText={touched.original && errors.original}
                                sx={{ mb: 3 }} />
                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                fullWidth
                                disabled={loading}
                                sx={{ borderRadius: 3 }}>
                                {loading ? "Shortening..." : "Shorten URL"}
                            </Button>
                        </Form>
                    )}
                </Formik>
                {error && (
                    <Typography color="error" textAlign="center" mt={2}>{error}</Typography>
                )}
                {short && (
                    <Box display="flex" alignItems="center" justifyContent="center" mt={4} width="100%">
                        <TextField
                            value={short}
                            label="Short URL"
                            variant="outlined"
                            fullWidth
                            slotProps={{
                                input: {
                                    readOnly: true,
                                    endAdornment: (
                                        <IconButton onClick={handleCopy}>
                                            <ContentCopyIcon />
                                        </IconButton>
                                    )
                                }
                            }} />
                    </Box>
                )}
            </Paper>
        </Box>
    );
}

export default Create;
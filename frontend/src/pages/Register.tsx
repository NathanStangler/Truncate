import { Formik, Form, ErrorMessage } from "formik";
import { object, string } from "yup";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {
    Box,
    Typography,
    TextField,
    Button,
    Link,
    Paper,
} from "@mui/material";
import { useAuth } from "../auth/AuthContext";

const Register: React.FC = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);

    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            width: '100%',
        }}>
            <Paper sx={{ width: "80%", p: 5 }}>
                <Typography variant="h4" textAlign="center" mb={2} color="primary.main">
                    Register
                </Typography>
                <Formik
                    initialValues={{ email: "", password: "" }}
                    validationSchema={object({
                        email: string().required("Email is required"),
                        password: string().min(6, "Password must be at least 6 characters").required("Password is required"),
                    })}
                    onSubmit={async (values, { setSubmitting }) => {
                        setSubmitting(true);
                        const success = await register(values);
                        if (success) {
                            navigate("/login");
                        } else {
                            setError("Registration failed.");
                        }
                        setSubmitting(false);
                    }}>
                    {({ isSubmitting, handleChange, handleBlur, values, touched, errors }) => (
                        <Form>
                            <TextField
                                label="Email"
                                name="email"
                                type="email"
                                value={values.email}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                fullWidth
                                error={touched.email && Boolean(errors.email)}
                                helperText={<ErrorMessage name="email" />}
                                sx={{ mb: 2 }} />
                            <TextField
                                label="Password"
                                name="password"
                                type="password"
                                value={values.password}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                fullWidth
                                error={touched.password && Boolean(errors.password)}
                                helperText={<ErrorMessage name="password" />}
                                sx={{ mb: 2 }} />
                            {error && (
                                <Typography color="error" variant="body2" textAlign="center">
                                    {error}
                                </Typography>
                            )}
                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                size="large"
                                sx={{ mt: 2 }}
                                disabled={isSubmitting}>
                                {isSubmitting ? "Registering..." : "Register"}
                            </Button>
                        </Form>
                    )}
                </Formik>
                <Typography mt={3} textAlign="center" variant="body2">
                    Already have an account?{" "}
                    <Link href="/login" underline="hover">
                        Login
                    </Link>
                </Typography>
            </Paper>
        </Box>
    );
};

export default Register;
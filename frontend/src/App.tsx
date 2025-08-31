import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Box } from "@mui/material";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Logout from "./pages/Logout";
import Dashboard from "./pages/Dashboard";
import Create from "./pages/Create";
import Navigation from './components/Navigation';
import Info from "./pages/Info";
import Management from "./pages/Management";
import Landing from "./pages/Landing";
import ProtectedRoute from "./auth/ProtectedRoute";

const App: React.FC = () => {
    return (
        <Router>
            <Navigation />
            <Box sx={{ height: 'calc(100vh - 64px)', overflowY: 'auto' }}>
                <Routes>
                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/create" element={<ProtectedRoute><Create /></ProtectedRoute>} />
                    <Route path="/info/:urlId" element={<ProtectedRoute><Info /></ProtectedRoute>} />
                    <Route path="/management" element={<ProtectedRoute><Management /></ProtectedRoute>} />
                    <Route path="/logout" element={<ProtectedRoute><Logout /></ProtectedRoute>} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/" element={<Landing />} />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </Box>
        </Router>
    );
};

export default App;
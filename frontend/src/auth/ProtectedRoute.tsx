import { ReactNode } from "react";
import Forbidden from "../pages/Forbidden";
import { useAuth } from "./AuthContext";

const ProtectedRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { token } = useAuth();

    if (!token) {
        return <Forbidden />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function PublicRoute({ children }: { children: React.ReactNode }) {
    const { token } = useAuth();
    if (token) return <Navigate to="/" replace />;
    return <>{children}</>;
}
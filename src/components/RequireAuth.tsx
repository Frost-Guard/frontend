import { getToken } from "../lib/api.ts";
import { useMe } from "../lib/useMe.ts";
import axios from "axios";
import { Navigate, Outlet, useLocation } from "react-router";

export function RequireAuth() {
    const token = getToken();
    const location = useLocation();
    const { isLoading, isError, error } = useMe();

    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }


    if (isLoading && navigator.onLine) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
                Checking session...
            </div>
        );
    }


    const isUnauthorized =
        isError &&
        axios.isAxiosError(error) &&
        error.response?.status === 401;

    if (isUnauthorized) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
}
import { createBrowserRouter, Navigate } from "react-router";
import Home from "../features/home/pages/Home";
import Register from "../features/auth/registration/pages/Register";
import Login from "../features/auth/login/pages/Login";
import { GuestRoute } from "../features/auth/components/GuestRoute";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute";
import Dashboard from "../features/dashboard/pages/Dashboard";

export const routes = createBrowserRouter([
    {
        path: "/",
        element: <Home />
    },
    {
        path: "/register",
        element: <GuestRoute><Register /></GuestRoute>
    },
    {
        path: "/login",
        element: <GuestRoute><Login /></GuestRoute>
    },
    {
        path: "/dashboard",
        element: <ProtectedRoute><Dashboard /></ProtectedRoute>
    },
    {
        // Any page that doesn't exist yet goes to the homepage
        path: "*",
        element: <Navigate to="/" replace />
    }
])

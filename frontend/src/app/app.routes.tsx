import { createBrowserRouter, Navigate } from "react-router";
import Register from "../features/auth/pages/Register";
import Login from "../features/auth/pages/Login";
import { GuestRoute } from "../features/auth/components/GuestRoute";
import { Protected } from "../components/Protected";
import Products from "../features/product/pages/buyer/Products";
import CreateProduct from "../features/product/pages/seller/CreateProduct";

export const routes = createBrowserRouter([
    {
        path: "/",
        element: <Products />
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
        path: "/seller/products/new",
        element: <Protected role="seller"><CreateProduct /></Protected>
    },
    {
        // Any page that doesn't exist yet goes to the homepage
        path: "*",
        element: <Navigate to="/" replace />
    }
])

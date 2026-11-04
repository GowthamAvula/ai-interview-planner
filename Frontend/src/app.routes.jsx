import { createBrowserRouter } from "react-router-dom";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Logout from "./features/auth/pages/Logout";
import Proctected from "./features/auth/components/proctected";
import Home from "./features/ai/pages/Home";
import Interview from "./features/ai/pages/interview";

export const Router = createBrowserRouter([
    {
        path: '/login',
        element: <Login />
    },
    {
        path: '/register',
        element: <Register />
    },
    {
        path: '/logout',
        element: <Logout />
    },
    {
        path: '/',
        element: <Proctected><Home /></Proctected>
    },
    {
        path: "/interview/:interviewId",
        element: <Proctected><Interview /></Proctected>
    }
]);

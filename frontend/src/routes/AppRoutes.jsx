
import { createBrowserRouter, Navigate } from "react-router-dom";

import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import VerifyEmailPage from "../features/auth/pages/VerifyEmailPage";
import ChatPage from "../features/chat/pages/ChatPage";
import DocumentsPage from "../features/documents/pages/DocumentsPage";

import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";

const router = createBrowserRouter(
    [
        {
            path: "/",
            element: <Navigate to="/login" replace />
        },
        {
            element: <PublicRoute />,
            children: [
                {
                    path: "/login",
                    element: <LoginPage />
                },
                {
                    path: "/register",
                    element: <RegisterPage />
                },
                {
                    path: "/verify-email",
                    element: <VerifyEmailPage />
                }
            ]
        },
        {
            element: <ProtectedRoute />,
            children: [
                {
                    path: "/main",
                    element: <ChatPage />
                },
                {
                    path: "/documents",
                    element: <DocumentsPage />
                }
            ]
        }
    ],
    {
        basename: "/Apna-GPT"
    }
);

export default router;

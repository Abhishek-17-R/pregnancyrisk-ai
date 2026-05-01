/**
 * ProtectedRoute — wrapper that redirects unauthenticated users to /login.
 * Uses TanStack Router's useNavigate for programmatic navigation.
 */

import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "../hooks/useAuth";

interface ProtectedRouteProps {
  /** The content to render when authenticated */
  children: React.ReactNode;
}

/**
 * Wrap any route element with <ProtectedRoute> to require authentication.
 * Unauthenticated visitors are redirected to /login.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: "/login" });
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    // Render nothing while navigating
    return null;
  }

  return <>{children}</>;
}

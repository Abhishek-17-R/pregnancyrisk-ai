/**
 * App.tsx — TanStack Router configuration and provider wrappers.
 *
 * Route tree:
 *   /               → LoginPage (public default)
 *   /login          → LoginPage        (public)
 *   /signup         → SignupPage       (public)
 *   /forgot-password→ ForgotPasswordPage (public)
 *   /dashboard      → DashboardPage    (protected)
 *   /predict        → PredictPage      (protected)
 *   /upload         → UploadPage       (protected)
 *   /history        → HistoryPage      (protected)
 *   /report         → ReportPage       (protected)
 *   /chatbot        → ChatbotPage      (protected)
 *   /news           → NewsPage         (protected)
 *   /schemes        → SchemesPage      (protected)
 *   /technology     → TechnologyPage   (protected)
 *   /settings       → SettingsPage     (protected)
 */

import { Skeleton } from "@/components/ui/skeleton";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { ProtectedRoute } from "./components/ProtectedRoute";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";

// ─── Lazy-loaded pages ────────────────────────────────────────────────────────

const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const PredictPage = lazy(() => import("./pages/PredictPage"));
const UploadPage = lazy(() => import("./pages/UploadPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const ReportPage = lazy(() => import("./pages/ReportPage"));
const ChatbotPage = lazy(() => import("./pages/ChatbotPage"));
const NewsPage = lazy(() => import("./pages/NewsPage"));
const SchemesPage = lazy(() => import("./pages/SchemesPage"));
const TechnologyPage = lazy(() => import("./pages/TechnologyPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

// ─── Page loading fallback ────────────────────────────────────────────────────

function PageLoading() {
  return (
    <div className="flex flex-col gap-4 p-8">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-96" />
      <div className="grid grid-cols-3 gap-4 mt-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    </div>
  );
}

// ─── Route tree ───────────────────────────────────────────────────────────────

const rootRoute = createRootRoute({
  component: () => (
    <Suspense fallback={<PageLoading />}>
      <Outlet />
    </Suspense>
  ),
});

/** Public routes */
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const signupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/signup",
  component: SignupPage,
});

const forgotPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/forgot-password",
  component: ForgotPasswordPage,
});

/** Protected route factory — wraps component in ProtectedRoute guard */
function makeProtectedRoute(path: string, Component: React.ComponentType) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: () => (
      <ProtectedRoute>
        <Component />
      </ProtectedRoute>
    ),
  });
}

const dashboardRoute = makeProtectedRoute("/dashboard", DashboardPage);
const predictRoute = makeProtectedRoute("/predict", PredictPage);
const uploadRoute = makeProtectedRoute("/upload", UploadPage);
const historyRoute = makeProtectedRoute("/history", HistoryPage);
const reportRoute = makeProtectedRoute("/report", ReportPage);
const chatbotRoute = makeProtectedRoute("/chatbot", ChatbotPage);
const newsRoute = makeProtectedRoute("/news", NewsPage);
const schemesRoute = makeProtectedRoute("/schemes", SchemesPage);
const technologyRoute = makeProtectedRoute("/technology", TechnologyPage);
const settingsRoute = makeProtectedRoute("/settings", SettingsPage);

/** Fallback — root shows login */
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => {
    const IndexRedirect = () => {
      return <LoginPage />;
    };
    return <IndexRedirect />;
  },
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  signupRoute,
  forgotPasswordRoute,
  dashboardRoute,
  predictRoute,
  uploadRoute,
  historyRoute,
  reportRoute,
  chatbotRoute,
  newsRoute,
  schemesRoute,
  technologyRoute,
  settingsRoute,
]);

const router = createRouter({ routeTree });

// ─── Type registration ────────────────────────────────────────────────────────

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return <RouterProvider router={router} />;
}

/**
 * Layout — shared shell for all authenticated pages.
 *
 * Renders:
 *   • A fixed sidebar with warm pregnancy-themed navigation
 *   • A sticky top header with app identity and user info
 *   • A scrollable main content area
 *   • A maternal health branding footer
 */

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Baby,
  BarChart3,
  Bot,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileUp,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Settings,
  Stethoscope,
  User,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

// ─── Navigation structure ─────────────────────────────────────────────────────

const primaryNav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/predict", label: "New Prediction", icon: Stethoscope },
  { to: "/upload", label: "Upload PDF", icon: FileUp },
  { to: "/history", label: "Patient History", icon: ClipboardList },
  { to: "/report", label: "Reports", icon: BarChart3 },
] as const;

const knowledgeNav = [
  { to: "/news", label: "News", icon: Newspaper },
  { to: "/schemes", label: "Schemes", icon: Building2 },
  { to: "/technology", label: "Technology", icon: FlaskConical },
] as const;

const supportNav = [
  { to: "/chatbot", label: "AI Chatbot", icon: Bot },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

// ─── Sub-components ───────────────────────────────────────────────────────────

interface NavItemProps {
  to: string;
  label: string;
  icon: React.ElementType;
  collapsed: boolean;
}

function NavItem({ to, label, icon: Icon, collapsed }: NavItemProps) {
  const routerState = useRouterState();
  const isActive = routerState.location.pathname === to;
  const ocid = `nav.${label.toLowerCase().replace(/\s+/g, "_")}.link`;

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            to={to}
            data-ocid={ocid}
            className={[
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-smooth",
              isActive
                ? "bg-primary/15 text-primary border border-primary/25 caring-shadow"
                : "text-muted-foreground hover:bg-primary/8 hover:text-primary",
            ].join(" ")}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </Link>
        </TooltipTrigger>
        {collapsed && (
          <TooltipContent side="right" className="text-xs">
            {label}
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
}

function NavSection({
  title,
  items,
  collapsed,
}: {
  title: string;
  items: ReadonlyArray<{ to: string; label: string; icon: React.ElementType }>;
  collapsed: boolean;
}) {
  return (
    <div className="mb-5">
      {!collapsed && (
        <p className="px-3 mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground/50">
          {title}
        </p>
      )}
      <div className="flex flex-col gap-0.5">
        {items.map((item) => (
          <NavItem key={item.to} {...item} collapsed={collapsed} />
        ))}
      </div>
    </div>
  );
}

// ─── Main Layout ──────────────────────────────────────────────────────────────

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/login" });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside
        data-ocid="sidebar.panel"
        className={[
          "flex flex-col bg-card border-r border-border transition-smooth shrink-0",
          collapsed ? "w-16" : "w-64",
        ].join(" ")}
      >
        {/* Logo / Brand */}
        <div
          className={[
            "flex items-center gap-2.5 px-3 h-16 border-b border-border shrink-0 maternal-gradient",
            collapsed ? "justify-center" : "",
          ].join(" ")}
        >
          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-primary/20 border border-primary/30 shrink-0">
            <Baby size={16} className="text-primary" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-display text-base font-semibold text-foreground leading-tight truncate block">
                PregnancyRisk<span className="text-primary"> AI</span>
              </span>
              <span className="text-[10px] text-muted-foreground leading-tight truncate block">
                Maternal Health Platform
              </span>
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto py-5 px-2 space-y-1">
          <NavSection
            title="Care Tools"
            items={primaryNav}
            collapsed={collapsed}
          />
          <NavSection
            title="Knowledge Hub"
            items={knowledgeNav}
            collapsed={collapsed}
          />
          <NavSection
            title="Support"
            items={supportNav}
            collapsed={collapsed}
          />
        </nav>

        {/* Collapse toggle */}
        <div className="px-2 pb-3 border-t border-border pt-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            data-ocid="sidebar.collapse_button"
            onClick={() => setCollapsed((v) => !v)}
            className="w-full flex items-center justify-center gap-2 text-muted-foreground hover:text-primary hover:bg-primary/8 transition-smooth"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && <span className="text-xs">Collapse</span>}
          </Button>
        </div>
      </aside>

      {/* ── Right column: header + content + footer ─────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header */}
        <header
          data-ocid="header.panel"
          className="h-16 flex items-center justify-between px-6 bg-card border-b border-border caring-shadow shrink-0"
        >
          <div className="flex items-center gap-2">
            <Stethoscope size={15} className="text-primary" />
            <span className="text-sm font-medium text-muted-foreground">
              Empowering Maternal Health
            </span>
          </div>

          {/* User info + logout */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/8 border border-primary/20">
              <User size={14} className="text-primary shrink-0" />
              <span
                data-ocid="header.user_identifier"
                className="text-sm font-medium text-foreground max-w-[160px] truncate"
              >
                {profile?.identifier ?? "—"}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              data-ocid="header.logout_button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-muted-foreground hover:text-destructive hover:border-destructive/40 hover:bg-destructive/5 transition-smooth rounded-full"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </Button>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto bg-background">{children}</main>

        {/* Footer */}
        <footer className="shrink-0 bg-card border-t border-border px-6 py-3 flex items-center justify-between maternal-gradient">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Stethoscope size={11} className="text-primary shrink-0" />
            PregnancyRisk AI &mdash; Empowering Maternal Health
          </p>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== "undefined" ? window.location.hostname : "",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}

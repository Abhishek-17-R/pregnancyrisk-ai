/**
 * LoginPage — warm pregnancy-themed authentication entry point.
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Baby, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const { login, isAuthenticated, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const routerState = useRouterState();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/dashboard" as string });
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) return null;
  void routerState;

  function validate(): boolean {
    const errors: typeof fieldErrors = {};
    if (!identifier.trim()) {
      errors.identifier = "Email or phone number is required.";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearError();
    if (!validate()) return;
    const success = await login(identifier.trim(), password);
    if (success) {
      navigate({ to: "/dashboard" as string });
    }
  }

  return (
    <div
      data-ocid="login.page"
      className="min-h-screen flex items-center justify-center px-4 py-8"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.97 0.03 15) 0%, oklch(0.95 0.04 290) 50%, oklch(0.97 0.02 40) 100%)",
      }}
    >
      {/* Decorative soft orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-secondary/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-primary/5 blur-2xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Brand header above card */}
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary shadow-lg mb-3"
            style={{ boxShadow: "0 8px 24px oklch(0.63 0.16 15 / 0.35)" }}
          >
            <Baby size={30} className="text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">
            PregnancyRisk AI
          </h1>
          <p className="text-sm text-muted-foreground mt-1 font-body">
            Supporting mothers, one insight at a time 🌸
          </p>
        </div>

        {/* Login card */}
        <div className="bg-card/95 backdrop-blur-sm border border-border/60 rounded-2xl p-8 shadow-xl">
          <div className="mb-6 text-center">
            <h2 className="text-xl font-display font-semibold text-foreground">
              Welcome back
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Sign in to your maternal health dashboard
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div
              data-ocid="login.error_state"
              className="mb-4 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Identifier */}
            <div className="space-y-1.5">
              <Label
                htmlFor="identifier"
                className="text-sm font-medium text-foreground"
              >
                Email or Phone Number
              </Label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60"
                />
                <Input
                  id="identifier"
                  data-ocid="login.identifier.input"
                  type="text"
                  autoComplete="username"
                  placeholder="you@example.com or +91 9876543210"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (fieldErrors.identifier) {
                      setFieldErrors((p) => ({ ...p, identifier: undefined }));
                    }
                  }}
                  onBlur={validate}
                  className="pl-9 border-border/80 focus:border-primary/60 rounded-xl"
                  aria-describedby={
                    fieldErrors.identifier ? "identifier-error" : undefined
                  }
                  aria-invalid={!!fieldErrors.identifier}
                />
              </div>
              {fieldErrors.identifier && (
                <p
                  id="identifier-error"
                  data-ocid="login.identifier.field_error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {fieldErrors.identifier}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-foreground"
                >
                  Password
                </Label>
                <Link
                  to="/forgot-password"
                  data-ocid="login.forgot_password.link"
                  className="text-xs text-primary hover:underline font-medium"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60"
                />
                <Input
                  id="password"
                  data-ocid="login.password.input"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((p) => ({ ...p, password: undefined }));
                    }
                  }}
                  onBlur={validate}
                  className="pl-9 pr-10 border-border/80 focus:border-primary/60 rounded-xl"
                  aria-describedby={
                    fieldErrors.password ? "password-error" : undefined
                  }
                  aria-invalid={!!fieldErrors.password}
                />
                <button
                  type="button"
                  data-ocid="login.password_toggle.button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p
                  id="password-error"
                  data-ocid="login.password.field_error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              data-ocid="login.submit_button"
              className="w-full rounded-xl font-semibold text-base py-5 mt-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <span
                  data-ocid="login.loading_state"
                  className="flex items-center gap-2"
                >
                  <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
                  Signing in…
                </span>
              ) : (
                <span className="flex items-center gap-2">Sign In</span>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              data-ocid="login.signup.link"
              className="text-primary font-semibold hover:underline"
            >
              Create account
            </Link>
          </p>
        </div>

        {/* Tagline below card */}
        <p className="text-center text-xs text-muted-foreground/70 mt-5 font-body">
          PregnancyRisk AI · Maternal Health Platform · Powered by AI
        </p>
      </div>
    </div>
  );
}

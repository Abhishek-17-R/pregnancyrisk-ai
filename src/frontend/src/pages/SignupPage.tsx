/**
 * SignupPage — warm pregnancy-themed new account registration.
 * Includes security question setup for password recovery.
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Baby,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { hashSecurityAnswer } from "../services/backend";

// ─── Security question options ────────────────────────────────────────────────

const SECURITY_QUESTIONS = [
  "What is your mother's maiden name?",
  "What was the name of your first pet?",
  "What city were you born in?",
  "What was your childhood nickname?",
  "What is your oldest sibling's middle name?",
  "What was the name of your elementary school?",
];

export default function SignupPage() {
  const { register, isAuthenticated, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [securityQuestion, setSecurityQuestion] = useState(
    SECURITY_QUESTIONS[0],
  );
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
    confirmPassword?: string;
    securityAnswer?: string;
  }>({});

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/dashboard" as string });
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) return null;

  function validate(): boolean {
    const errors: typeof fieldErrors = {};
    if (!identifier.trim()) {
      errors.identifier = "Email or phone number is required.";
    } else if (
      !identifier.includes("@") &&
      !/^\+?\d{7,15}$/.test(identifier.replace(/\s/g, ""))
    ) {
      errors.identifier = "Enter a valid email address or phone number.";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }
    if (!securityAnswer.trim()) {
      errors.securityAnswer = "Security answer is required.";
    } else if (securityAnswer.trim().length < 2) {
      errors.securityAnswer = "Answer must be at least 2 characters.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearError();
    if (!validate()) return;
    const answerHash = await hashSecurityAnswer(securityAnswer);
    const success = await register(
      identifier.trim(),
      password,
      securityQuestion,
      answerHash,
    );
    if (success) {
      navigate({ to: "/dashboard" as string });
    }
  }

  return (
    <div
      data-ocid="signup.page"
      className="min-h-screen flex items-center justify-center px-4 py-8"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.95 0.04 290) 0%, oklch(0.97 0.03 15) 50%, oklch(0.96 0.03 40) 100%)",
      }}
    >
      {/* Decorative orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 right-0 w-96 h-96 rounded-full bg-secondary/10 blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Brand header */}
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
            Your trusted maternal health companion 💜
          </p>
        </div>

        {/* Signup card */}
        <div className="bg-card/95 backdrop-blur-sm border border-border/60 rounded-2xl p-8 shadow-xl">
          <div className="mb-6 text-center">
            <h2 className="text-xl font-display font-semibold text-foreground">
              Create your account
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Join thousands of mothers and healthcare providers
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div
              data-ocid="signup.error_state"
              className="mb-4 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                  data-ocid="signup.identifier.input"
                  type="text"
                  autoComplete="username"
                  placeholder="you@example.com or +91 9876543210"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (fieldErrors.identifier)
                      setFieldErrors((p) => ({ ...p, identifier: undefined }));
                  }}
                  onBlur={validate}
                  className="pl-9 border-border/80 focus:border-primary/60 rounded-xl"
                  aria-describedby={
                    fieldErrors.identifier ? "s-identifier-error" : undefined
                  }
                  aria-invalid={!!fieldErrors.identifier}
                />
              </div>
              {fieldErrors.identifier && (
                <p
                  id="s-identifier-error"
                  data-ocid="signup.identifier.field_error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {fieldErrors.identifier}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label
                htmlFor="s-password"
                className="text-sm font-medium text-foreground"
              >
                Password
              </Label>
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60"
                />
                <Input
                  id="s-password"
                  data-ocid="signup.password.input"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a password (min. 6 chars)"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password)
                      setFieldErrors((p) => ({ ...p, password: undefined }));
                  }}
                  onBlur={validate}
                  className="pl-9 pr-10 border-border/80 focus:border-primary/60 rounded-xl"
                  aria-describedby={
                    fieldErrors.password ? "s-password-error" : undefined
                  }
                  aria-invalid={!!fieldErrors.password}
                />
                <button
                  type="button"
                  data-ocid="signup.password_toggle.button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p
                  id="s-password-error"
                  data-ocid="signup.password.field_error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Confirm password */}
            <div className="space-y-1.5">
              <Label
                htmlFor="s-confirm"
                className="text-sm font-medium text-foreground"
              >
                Confirm Password
              </Label>
              <div className="relative">
                <ShieldCheck
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60"
                />
                <Input
                  id="s-confirm"
                  data-ocid="signup.confirm_password.input"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword)
                      setFieldErrors((p) => ({
                        ...p,
                        confirmPassword: undefined,
                      }));
                  }}
                  onBlur={validate}
                  className="pl-9 pr-10 border-border/80 focus:border-primary/60 rounded-xl"
                  aria-describedby={
                    fieldErrors.confirmPassword ? "s-confirm-error" : undefined
                  }
                  aria-invalid={!!fieldErrors.confirmPassword}
                />
                <button
                  type="button"
                  data-ocid="signup.confirm_toggle.button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p
                  id="s-confirm-error"
                  data-ocid="signup.confirm_password.field_error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Security question divider */}
            <div className="pt-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 h-px bg-border/60" />
                <span className="text-xs text-muted-foreground font-medium px-1 flex items-center gap-1">
                  <HelpCircle size={11} />
                  Password Recovery
                </span>
                <div className="flex-1 h-px bg-border/60" />
              </div>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                Choose a security question. You'll answer this to reset your
                password if you forget it.
              </p>

              {/* Security question select */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="s-question"
                  className="text-sm font-medium text-foreground"
                >
                  Security Question
                </Label>
                <select
                  id="s-question"
                  data-ocid="signup.security_question.select"
                  value={securityQuestion}
                  onChange={(e) => setSecurityQuestion(e.target.value)}
                  className="w-full rounded-xl border border-border/80 bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-colors"
                >
                  {SECURITY_QUESTIONS.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Security answer */}
            <div className="space-y-1.5">
              <Label
                htmlFor="s-answer"
                className="text-sm font-medium text-foreground"
              >
                Your Answer
              </Label>
              <div className="relative">
                <HelpCircle
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60"
                />
                <Input
                  id="s-answer"
                  data-ocid="signup.security_answer.input"
                  type="text"
                  autoComplete="off"
                  placeholder="Your answer (not case-sensitive)"
                  value={securityAnswer}
                  onChange={(e) => {
                    setSecurityAnswer(e.target.value);
                    if (fieldErrors.securityAnswer)
                      setFieldErrors((p) => ({
                        ...p,
                        securityAnswer: undefined,
                      }));
                  }}
                  onBlur={validate}
                  className="pl-9 border-border/80 focus:border-primary/60 rounded-xl"
                  aria-describedby={
                    fieldErrors.securityAnswer ? "s-answer-error" : undefined
                  }
                  aria-invalid={!!fieldErrors.securityAnswer}
                />
              </div>
              {fieldErrors.securityAnswer && (
                <p
                  id="s-answer-error"
                  data-ocid="signup.security_answer.field_error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {fieldErrors.securityAnswer}
                </p>
              )}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              data-ocid="signup.submit_button"
              className="w-full rounded-xl font-semibold text-base py-5 mt-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <span
                  data-ocid="signup.loading_state"
                  className="flex items-center gap-2"
                >
                  <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
                  Creating account…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Create My Account
                </span>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              data-ocid="signup.login.link"
              className="text-primary font-semibold hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground/70 mt-5 font-body">
          PregnancyRisk AI · Maternal Health Platform · Powered by AI
        </p>
      </div>
    </div>
  );
}

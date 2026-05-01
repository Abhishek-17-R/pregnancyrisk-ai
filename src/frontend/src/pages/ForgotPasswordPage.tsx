/**
 * ForgotPasswordPage — multi-step password reset via security question.
 *
 * Step 1: Enter identifier → look up security question
 * Step 2: Answer security question + set new password → reset
 * Step 3: Success + link back to login
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActor } from "@caffeineai/core-infrastructure";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Baby,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  Lock,
  Mail,
} from "lucide-react";
import { useState } from "react";
import { createActor } from "../backend";
import {
  getSecurityQuestion,
  hashPassword,
  hashSecurityAnswer,
  resetPasswordWithSecurityAnswer,
} from "../services/backend";

// ─── Step indicator ───────────────────────────────────────────────────────────

const STEPS = ["Find Account", "Reset Password", "Done"];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {STEPS.map((label, i) => {
        const idx = i + 1;
        const active = idx === current;
        const done = idx < current;
        return (
          <div key={label} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-0.5">
              <div
                className={[
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                  done
                    ? "bg-primary text-primary-foreground"
                    : active
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground",
                ].join(" ")}
              >
                {done ? <CheckCircle2 size={16} /> : idx}
              </div>
              <span
                className={[
                  "text-[10px] font-medium",
                  active ? "text-primary" : "text-muted-foreground",
                ].join(" ")}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={[
                  "w-10 h-0.5 rounded mb-4 transition-colors",
                  done ? "bg-primary" : "bg-border",
                ].join(" ")}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function ForgotPasswordPage() {
  const { actor } = useActor(createActor);
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 1 state
  const [identifier, setIdentifier] = useState("");
  const [identifierError, setIdentifierError] = useState<string | undefined>();

  // Step 2 state
  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step2Errors, setStep2Errors] = useState<{
    securityAnswer?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  // ─── Step 1: find account ───────────────────────────────────────────────────

  async function handleFindAccount(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setIdentifierError(undefined);

    if (!identifier.trim()) {
      setIdentifierError("Email or phone number is required.");
      return;
    }

    if (!actor) {
      setErrorMsg("Backend not available. Please try again.");
      return;
    }

    setIsLoading(true);
    try {
      const question = await getSecurityQuestion(actor, identifier.trim());
      if (!question) {
        setErrorMsg("No account found with this identifier.");
        return;
      }
      setSecurityQuestion(question);
      setStep(2);
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  // ─── Step 2: validate fields ────────────────────────────────────────────────

  function validateStep2(): boolean {
    const errors: typeof step2Errors = {};
    if (!securityAnswer.trim()) {
      errors.securityAnswer = "Please enter your security answer.";
    }
    if (!newPassword) {
      errors.newPassword = "New password is required.";
    } else if (newPassword.length < 6) {
      errors.newPassword = "Password must be at least 6 characters.";
    }
    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }
    setStep2Errors(errors);
    return Object.keys(errors).length === 0;
  }

  // ─── Step 2: reset password ─────────────────────────────────────────────────

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!validateStep2()) return;
    if (!actor) {
      setErrorMsg("Backend not available. Please try again.");
      return;
    }

    setIsLoading(true);
    try {
      const [answerHash, newPassHash] = await Promise.all([
        hashSecurityAnswer(securityAnswer),
        hashPassword(newPassword),
      ]);

      const result = await resetPasswordWithSecurityAnswer(
        actor,
        identifier.trim(),
        answerHash,
        newPassHash,
      );

      if (result.__kind__ === "ok") {
        setStep(3);
      } else {
        // Distinguish wrong answer from other errors
        if (
          result.err.toLowerCase().includes("answer") ||
          result.err.toLowerCase().includes("incorrect") ||
          result.err.toLowerCase().includes("invalid")
        ) {
          setErrorMsg("Incorrect security answer. Please try again.");
        } else {
          setErrorMsg(result.err);
        }
      }
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  // ─── Shared background + layout ─────────────────────────────────────────────

  return (
    <div
      data-ocid="forgot-password.page"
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
        <div className="absolute top-1/3 right-1/4 w-48 h-48 rounded-full bg-primary/5 blur-2xl" />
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
            Let's get you back in 🌸
          </p>
        </div>

        {/* Card */}
        <div className="bg-card/95 backdrop-blur-sm border border-border/60 rounded-2xl p-8 shadow-xl">
          <StepIndicator current={step} />

          {/* ── Step 1 ── */}
          {step === 1 && (
            <>
              <div className="mb-6 text-center">
                <h2 className="text-xl font-display font-semibold text-foreground">
                  Find Your Account
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Enter the email or phone you registered with
                </p>
              </div>

              {errorMsg && (
                <div
                  data-ocid="forgot-password.error_state"
                  className="mb-4 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-start gap-2"
                  role="alert"
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {errorMsg}
                </div>
              )}

              <form
                onSubmit={handleFindAccount}
                noValidate
                className="space-y-5"
              >
                <div className="space-y-1.5">
                  <Label
                    htmlFor="fp-identifier"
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
                      id="fp-identifier"
                      data-ocid="forgot-password.identifier.input"
                      type="text"
                      autoComplete="username"
                      placeholder="you@example.com or +91 9876543210"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        setIdentifierError(undefined);
                      }}
                      className="pl-9 border-border/80 focus:border-primary/60 rounded-xl"
                      aria-describedby={
                        identifierError ? "fp-id-error" : undefined
                      }
                      aria-invalid={!!identifierError}
                    />
                  </div>
                  {identifierError && (
                    <p
                      id="fp-id-error"
                      data-ocid="forgot-password.identifier.field_error"
                      className="text-xs text-destructive"
                      role="alert"
                    >
                      {identifierError}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  data-ocid="forgot-password.find_account.primary_button"
                  className="w-full rounded-xl font-semibold text-base py-5"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span
                      data-ocid="forgot-password.step1.loading_state"
                      className="flex items-center gap-2"
                    >
                      <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
                      Searching…
                    </span>
                  ) : (
                    "Find My Account"
                  )}
                </Button>
              </form>
            </>
          )}

          {/* ── Step 2 ── */}
          {step === 2 && (
            <>
              <div className="mb-6 text-center">
                <h2 className="text-xl font-display font-semibold text-foreground">
                  Reset Your Password
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Answer your security question and choose a new password
                </p>
              </div>

              {errorMsg && (
                <div
                  data-ocid="forgot-password.step2.error_state"
                  className="mb-4 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-start gap-2"
                  role="alert"
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {errorMsg}
                </div>
              )}

              {/* Security question display */}
              <div className="mb-5 px-4 py-3 rounded-xl bg-primary/5 border border-primary/20">
                <div className="flex items-start gap-2">
                  <HelpCircle
                    size={15}
                    className="text-primary mt-0.5 shrink-0"
                  />
                  <div>
                    <p className="text-xs font-semibold text-primary mb-0.5">
                      Security Question
                    </p>
                    <p className="text-sm text-foreground">
                      {securityQuestion}
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleResetPassword}
                noValidate
                className="space-y-4"
              >
                {/* Security answer */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="fp-answer"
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
                      id="fp-answer"
                      data-ocid="forgot-password.security_answer.input"
                      type="text"
                      autoComplete="off"
                      placeholder="Enter your answer (not case-sensitive)"
                      value={securityAnswer}
                      onChange={(e) => {
                        setSecurityAnswer(e.target.value);
                        if (step2Errors.securityAnswer)
                          setStep2Errors((p) => ({
                            ...p,
                            securityAnswer: undefined,
                          }));
                      }}
                      className="pl-9 border-border/80 focus:border-primary/60 rounded-xl"
                      aria-describedby={
                        step2Errors.securityAnswer
                          ? "fp-answer-error"
                          : undefined
                      }
                      aria-invalid={!!step2Errors.securityAnswer}
                    />
                  </div>
                  {step2Errors.securityAnswer && (
                    <p
                      id="fp-answer-error"
                      data-ocid="forgot-password.security_answer.field_error"
                      className="text-xs text-destructive"
                      role="alert"
                    >
                      {step2Errors.securityAnswer}
                    </p>
                  )}
                </div>

                {/* New password */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="fp-new-password"
                    className="text-sm font-medium text-foreground"
                  >
                    New Password
                  </Label>
                  <div className="relative">
                    <Lock
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60"
                    />
                    <Input
                      id="fp-new-password"
                      data-ocid="forgot-password.new_password.input"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="New password (min. 6 chars)"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (step2Errors.newPassword)
                          setStep2Errors((p) => ({
                            ...p,
                            newPassword: undefined,
                          }));
                      }}
                      className="pl-9 pr-10 border-border/80 focus:border-primary/60 rounded-xl"
                      aria-describedby={
                        step2Errors.newPassword ? "fp-newpw-error" : undefined
                      }
                      aria-invalid={!!step2Errors.newPassword}
                    />
                    <button
                      type="button"
                      data-ocid="forgot-password.new_password_toggle.button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showNewPassword ? (
                        <EyeOff size={15} />
                      ) : (
                        <Eye size={15} />
                      )}
                    </button>
                  </div>
                  {step2Errors.newPassword && (
                    <p
                      id="fp-newpw-error"
                      data-ocid="forgot-password.new_password.field_error"
                      className="text-xs text-destructive"
                      role="alert"
                    >
                      {step2Errors.newPassword}
                    </p>
                  )}
                </div>

                {/* Confirm new password */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="fp-confirm-password"
                    className="text-sm font-medium text-foreground"
                  >
                    Confirm New Password
                  </Label>
                  <div className="relative">
                    <Lock
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60"
                    />
                    <Input
                      id="fp-confirm-password"
                      data-ocid="forgot-password.confirm_password.input"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter your new password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (step2Errors.confirmPassword)
                          setStep2Errors((p) => ({
                            ...p,
                            confirmPassword: undefined,
                          }));
                      }}
                      className="pl-9 pr-10 border-border/80 focus:border-primary/60 rounded-xl"
                      aria-describedby={
                        step2Errors.confirmPassword
                          ? "fp-confirm-error"
                          : undefined
                      }
                      aria-invalid={!!step2Errors.confirmPassword}
                    />
                    <button
                      type="button"
                      data-ocid="forgot-password.confirm_toggle.button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={15} />
                      ) : (
                        <Eye size={15} />
                      )}
                    </button>
                  </div>
                  {step2Errors.confirmPassword && (
                    <p
                      id="fp-confirm-error"
                      data-ocid="forgot-password.confirm_password.field_error"
                      className="text-xs text-destructive"
                      role="alert"
                    >
                      {step2Errors.confirmPassword}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  data-ocid="forgot-password.reset.primary_button"
                  className="w-full rounded-xl font-semibold text-base py-5 mt-1"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span
                      data-ocid="forgot-password.step2.loading_state"
                      className="flex items-center gap-2"
                    >
                      <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
                      Resetting password…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Lock size={15} />
                      Reset Password
                    </span>
                  )}
                </Button>
              </form>

              {/* Admin reset callout */}
              <div className="mt-5 px-4 py-3 rounded-xl bg-muted/60 border border-border/60 flex items-start gap-2">
                <Info
                  size={15}
                  className="text-muted-foreground mt-0.5 shrink-0"
                />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-foreground">
                    Forgotten your security answer?
                  </span>{" "}
                  Contact the administrator to manually reset your account.
                </p>
              </div>

              <button
                type="button"
                data-ocid="forgot-password.back.button"
                onClick={() => {
                  setStep(1);
                  setErrorMsg(null);
                  setStep2Errors({});
                }}
                className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                ← Back to Find Account
              </button>
            </>
          )}

          {/* ── Step 3 — success ── */}
          {step === 3 && (
            <div
              data-ocid="forgot-password.success_state"
              className="text-center py-4"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <CheckCircle2 size={32} className="text-primary" />
              </div>
              <h2 className="text-xl font-display font-semibold text-foreground mb-2">
                Password Reset!
              </h2>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                Your password has been successfully reset. You can now log in
                with your new password.
              </p>
              <Button
                data-ocid="forgot-password.go_to_login.primary_button"
                className="w-full rounded-xl font-semibold text-base py-5"
                onClick={() => navigate({ to: "/login" as string })}
              >
                <span className="flex items-center gap-2">Go to Sign In</span>
              </Button>
            </div>
          )}

          {/* Back to login link (steps 1 and 2 only) */}
          {step !== 3 && (
            <p className="mt-5 text-center text-sm text-muted-foreground">
              Remember your password?{" "}
              <Link
                to="/login"
                data-ocid="forgot-password.login.link"
                className="text-primary font-semibold hover:underline"
              >
                Sign in
              </Link>
            </p>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground/70 mt-5 font-body">
          PregnancyRisk AI · Maternal Health Platform · Powered by AI
        </p>
      </div>
    </div>
  );
}

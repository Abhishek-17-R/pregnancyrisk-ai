/**
 * useAuth — central authentication hook.
 *
 * Manages session state, exposes login/register/logout/updateProfile helpers,
 * and reads/writes the session from localStorage.
 */

import { useActor } from "@caffeineai/core-infrastructure";
import { useCallback, useEffect, useState } from "react";
import { createActor } from "../backend";
import {
  clearSession,
  fetchProfile,
  loadSession,
  loginUser,
  logoutUser,
  registerUser,
  saveSession,
  updateProfile as updateProfileService,
} from "../services/backend";
import type { AuthSession, UpdateProfilePayload, UserProfile } from "../types";

// ─── Hook return shape ────────────────────────────────────────────────────────

export interface UseAuthReturn {
  /** Authenticated user profile, or null when logged out */
  profile: UserProfile | null;
  /** Raw session token used for backend calls */
  token: string | null;
  /** True while an auth operation is in flight */
  isLoading: boolean;
  /** Last auth error message */
  error: string | null;
  /** True when a valid session exists */
  isAuthenticated: boolean;
  /** Log in with identifier (email/phone) + password */
  login: (identifier: string, password: string) => Promise<boolean>;
  /** Register a new account with security question */
  register: (
    identifier: string,
    password: string,
    securityQuestion: string,
    securityAnswerHash: string,
  ) => Promise<boolean>;
  /** Log out and clear the session */
  logout: () => Promise<void>;
  /** Clear any error message */
  clearError: () => void;
  /** Fetch and refresh the profile from backend */
  refreshProfile: () => Promise<void>;
  /** Update profile fields and refresh session state */
  updateProfile: (payload: UpdateProfilePayload) => Promise<boolean>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): UseAuthReturn {
  // Pass the generated createActor factory so the hook can build a typed actor
  const { actor } = useActor(createActor);

  const [session, setSession] = useState<AuthSession | null>(() =>
    loadSession(),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Re-hydrate session from localStorage on mount
  useEffect(() => {
    const stored = loadSession();
    if (stored) setSession(stored);
  }, []);

  /** Log in an existing user */
  const login = useCallback(
    async (identifier: string, password: string): Promise<boolean> => {
      if (!actor) {
        setError("Backend not available. Please try again.");
        return false;
      }
      setIsLoading(true);
      setError(null);
      try {
        const result = await loginUser(actor, identifier, password);
        if (result.__kind__ === "ok") {
          const newSession: AuthSession = {
            token: result.ok.token,
            profile: result.ok.profile,
          };
          saveSession(newSession);
          setSession(newSession);
          return true;
        }
        setError(result.err);
        return false;
      } catch (e) {
        const msg =
          e instanceof Error ? e.message : "Login failed. Please try again.";
        setError(msg);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [actor],
  );

  /** Register a new user account with security question */
  const register = useCallback(
    async (
      identifier: string,
      password: string,
      securityQuestion: string,
      securityAnswerHash: string,
    ): Promise<boolean> => {
      if (!actor) {
        setError("Backend not available. Please try again.");
        return false;
      }
      setIsLoading(true);
      setError(null);
      try {
        const result = await registerUser(
          actor,
          identifier,
          password,
          securityQuestion,
          securityAnswerHash,
        );
        if (result.__kind__ === "ok") {
          const newSession: AuthSession = {
            token: result.ok.token,
            profile: result.ok.profile,
          };
          saveSession(newSession);
          setSession(newSession);
          return true;
        }
        setError(result.err);
        return false;
      } catch (e) {
        const msg =
          e instanceof Error
            ? e.message
            : "Registration failed. Please try again.";
        setError(msg);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [actor],
  );

  /** Log out and invalidate the backend session */
  const logout = useCallback(async (): Promise<void> => {
    if (actor && session?.token) {
      await logoutUser(actor, session.token).catch(() => {
        // Best-effort logout — clear locally regardless
      });
    }
    clearSession();
    setSession(null);
  }, [actor, session]);

  /** Fetch the latest profile from backend and update local session */
  const refreshProfile = useCallback(async (): Promise<void> => {
    if (!actor || !session?.token) return;
    try {
      const updatedProfile = await fetchProfile(actor, session.token);
      if (updatedProfile) {
        const updatedSession: AuthSession = {
          token: session.token,
          profile: updatedProfile,
        };
        saveSession(updatedSession);
        setSession(updatedSession);
      }
    } catch {
      // Silently fail — profile stays as-is
    }
  }, [actor, session]);

  /** Update profile fields and refresh session state */
  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload): Promise<boolean> => {
      if (!actor || !session?.token) {
        setError("Not authenticated. Please log in again.");
        return false;
      }
      setIsLoading(true);
      setError(null);
      try {
        const updatedProfile = await updateProfileService(
          actor,
          session.token,
          payload,
        );
        const updatedSession: AuthSession = {
          token: session.token,
          profile: updatedProfile,
        };
        saveSession(updatedSession);
        setSession(updatedSession);
        return true;
      } catch (e) {
        const msg =
          e instanceof Error ? e.message : "Failed to update profile.";
        setError(msg);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [actor, session],
  );

  /** Clear the current error message */
  const clearError = useCallback(() => setError(null), []);

  return {
    profile: session?.profile ?? null,
    token: session?.token ?? null,
    isLoading,
    error,
    isAuthenticated: !!session?.token,
    login,
    register,
    logout,
    clearError,
    refreshProfile,
    updateProfile,
  };
}

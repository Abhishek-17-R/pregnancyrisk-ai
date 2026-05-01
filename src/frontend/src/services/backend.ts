/**
 * Backend service layer — wraps raw actor calls with typed helpers.
 * All canister interactions go through this module.
 * The actor is passed in from the calling hook (useAuth, useQueries, etc.)
 */

import type { backendInterface } from "../backend.d.ts";
import type {
  AuthResult,
  AuthSession,
  PregnancyInput,
  PredictionRecord,
  PredictionResult,
  UpdateProfilePayload,
  UserProfile,
} from "../types";

/**
 * Extended interface covering new security-question / password-reset methods
 * and profile update method added to the backend.
 * backendInterface will be regenerated via `pnpm bindgen` once the backend
 * migration is stable; until then we cast where needed.
 */
interface ExtendedBackend {
  register(
    identifier: string,
    passwordHash: string,
    securityQuestion: string,
    securityAnswerHash: string
  ): Promise<AuthResult>;
  getSecurityQuestion(identifier: string): Promise<[] | [string]>;
  resetPasswordWithSecurityAnswer(
    identifier: string,
    securityAnswerHash: string,
    newPasswordHash: string
  ): Promise<AuthResult>;
  updateProfile(
    token: string,
    payload: UpdateProfilePayload
  ): Promise<{ __kind__: "ok"; ok: UserProfile } | { __kind__: "err"; err: string }>;
}

/** Cast actor to ExtendedBackend for new methods not yet in generated bindings */
function asExtended(actor: backendInterface): ExtendedBackend {
  return actor as unknown as ExtendedBackend;
}

// ─── Session storage helpers ─────────────────────────────────────────────────

const SESSION_KEY = "pregnancy_ai_session";

/** Persist the auth session to localStorage */
export function saveSession(session: AuthSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/** Load the auth session from localStorage, or null if absent */
export function loadSession(): AuthSession | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

/** Clear the auth session from localStorage */
export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// ─── Password / answer hashing ────────────────────────────────────────────────

/**
 * Hash a string using SHA-256 via the Web Crypto API.
 * Returns a hex string suitable for sending to the backend.
 */
async function hashString(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Hash a password using SHA-256 via the Web Crypto API.
 * Returns a hex string suitable for sending to the backend.
 */
export async function hashPassword(password: string): Promise<string> {
  return hashString(password);
}

/**
 * Hash a security answer using SHA-256 via the Web Crypto API.
 * Normalises the answer (lowercase, trimmed) before hashing for consistency.
 */
export async function hashSecurityAnswer(answer: string): Promise<string> {
  return hashString(answer.trim().toLowerCase());
}

// ─── Auth service ─────────────────────────────────────────────────────────────

/**
 * Register a new user with identifier, password, security question and answer.
 * Returns a typed AuthResult discriminated union.
 */
export async function registerUser(
  actor: backendInterface,
  identifier: string,
  password: string,
  securityQuestion: string,
  securityAnswerHash: string
): Promise<AuthResult> {
  const hash = await hashPassword(password);
  const result = await asExtended(actor).register(
    identifier,
    hash,
    securityQuestion,
    securityAnswerHash
  );
  return result as AuthResult;
}

/**
 * Log in an existing user.
 * Returns a typed AuthResult discriminated union.
 */
export async function loginUser(
  actor: backendInterface,
  identifier: string,
  password: string
): Promise<AuthResult> {
  const hash = await hashPassword(password);
  const result = await actor.login(identifier, hash);
  return result as AuthResult;
}

/**
 * Log out and invalidate the session token on the backend.
 */
export async function logoutUser(
  actor: backendInterface,
  token: string
): Promise<void> {
  await actor.logout(token);
  clearSession();
}

/**
 * Fetch the profile for the currently authenticated user.
 * Returns null if the session is invalid.
 */
export async function fetchProfile(
  actor: backendInterface,
  token: string
): Promise<UserProfile | null> {
  const result = await actor.getProfile(token);
  return result as UserProfile | null;
}

/**
 * Update the authenticated user's profile fields.
 * Returns the updated UserProfile on success.
 */
export async function updateProfile(
  actor: backendInterface,
  token: string,
  payload: UpdateProfilePayload
): Promise<UserProfile> {
  const result = await asExtended(actor).updateProfile(token, payload);
  if (result.__kind__ === "err") {
    throw new Error(result.err);
  }
  return result.ok;
}

/**
 * Retrieve the security question registered for an identifier.
 * Returns null when no account is found for that identifier.
 */
export async function getSecurityQuestion(
  actor: backendInterface,
  identifier: string
): Promise<string | null> {
  const result = await asExtended(actor).getSecurityQuestion(identifier);
  // Motoko returns ?Text which maps to [] | [string]
  if (Array.isArray(result)) {
    return result.length > 0 ? (result[0] as string) : null;
  }
  return (result as string | null) ?? null;
}

/**
 * Reset a user's password using their security answer.
 * Returns an AuthResult — ok on success, err with a message on failure.
 */
export async function resetPasswordWithSecurityAnswer(
  actor: backendInterface,
  identifier: string,
  securityAnswerHash: string,
  newPasswordHash: string
): Promise<AuthResult> {
  const result = await asExtended(actor).resetPasswordWithSecurityAnswer(
    identifier,
    securityAnswerHash,
    newPasswordHash
  );
  return result as AuthResult;
}

// ─── Prediction service ───────────────────────────────────────────────────────

/**
 * Run a pregnancy risk prediction without saving it.
 * Passes patient info fields (name, notes, lmpDate) plus 9 clinical params.
 * Backend signature: predict(patientName, patientNotes, lmpDate, age, ...)
 */
export async function runPrediction(
  actor: backendInterface,
  input: PregnancyInput
): Promise<PredictionResult> {
  const raw = await actor.predict(
    input.patientName ?? null,
    input.patientNotes ?? null,
    input.lmpDate ?? null,
    input.age,
    input.systolicBP,
    input.diastolicBP,
    input.hemoglobin,
    input.bmi,
    input.diabetes,
    input.parity,
    input.prevCSection,
    input.ancVisits
  );
  const result = raw as PredictionResult;
  // Normalise backend 'High'/'Low' to frontend-expected 'High Risk'/'Low Risk'
  if (result.riskCategory === "High") result.riskCategory = "High Risk";
  else if (result.riskCategory === "Low") result.riskCategory = "Low Risk";
  return result;
}

/**
 * Run a prediction AND persist it to the user's history.
 * Passes patient info fields plus 9 clinical params to the backend.
 * Returns the saved PredictionRecord.
 */
export async function savePrediction(
  actor: backendInterface,
  token: string,
  input: PregnancyInput
): Promise<PredictionRecord> {
  const result = await actor.savePrediction(
    token,
    input.patientName ?? null,
    input.patientNotes ?? null,
    input.lmpDate ?? null,
    input.age,
    input.systolicBP,
    input.diastolicBP,
    input.hemoglobin,
    input.bmi,
    input.diabetes,
    input.parity,
    input.prevCSection,
    input.ancVisits
  );
  if (result.__kind__ === "err") {
    throw new Error(result.err);
  }
  return result.ok as PredictionRecord;
}

/**
 * Retrieve the full prediction history for the authenticated user.
 */
export async function getPredictionHistory(
  actor: backendInterface,
  token: string
): Promise<PredictionRecord[]> {
  const result = await actor.getPredictionHistory(token);
  if (result.__kind__ === "err") {
    throw new Error(result.err);
  }
  return result.ok as PredictionRecord[];
}

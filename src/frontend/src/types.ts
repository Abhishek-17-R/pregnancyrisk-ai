/**
 * Shared TypeScript interfaces for the PregnancyRisk AI system.
 * These mirror the backend Candid types and are used throughout the frontend.
 */

import type { Principal } from "@icp-sdk/core/principal";

// ─── Core Data Types ────────────────────────────────────────────────────────

/** Input parameters collected for risk prediction */
export interface PregnancyInput {
  // Patient details
  patientName?: string;
  patientNotes?: string;
  lmpDate?: string;
  /** Direct pregnancy month (1–9) entered by clinician or extracted from PDF */
  pregnancyMonth?: number;
  // Clinical measurements
  age: bigint;
  systolicBP: bigint;
  diastolicBP: bigint;
  hemoglobin: number;
  bmi: number;
  diabetes: boolean;
  parity: bigint;
  prevCSection: boolean;
  ancVisits: bigint;
}

/** Result returned by the ML prediction engine */
export interface PredictionResult {
  riskCategory: string; // "High Risk" | "Low Risk"
  probability: number; // 0.0 – 1.0
  interpretation: string;
  timestamp: bigint;
  gestationalAgeWeeks: bigint;
  trimester: string; // "1st Trimester" | "2nd Trimester" | "3rd Trimester"
}

/** A saved prediction record linked to a user session */
export interface PredictionRecord {
  id: string;
  input: PregnancyInput;
  result: PredictionResult;
  userId: Principal;
}

// ─── Auth Types ─────────────────────────────────────────────────────────────

/** Authenticated user profile */
export interface UserProfile {
  id: Principal;
  identifier: string; // email or phone
  createdAt: bigint;
  securityQuestion?: string;
  name?: string;
  username?: string;
  phone?: string;
  dateOfBirth?: string;
  pregnancyMonth?: number;
  profileImageUrl?: string;
}

/** Payload for updating a user profile */
export interface UpdateProfilePayload {
  name?: string;
  username?: string;
  phone?: string;
  dateOfBirth?: string;
  pregnancyMonth?: number;
  profileImageUrl?: string;
}

/** Successful auth payload (token + profile) */
export interface AuthPayload {
  token: string;
  profile: UserProfile;
}

/** Discriminated union for backend auth results */
export type AuthResult =
  | { __kind__: "ok"; ok: AuthPayload }
  | { __kind__: "err"; err: string };

// ─── Session ─────────────────────────────────────────────────────────────────

/** Auth session stored in localStorage */
export interface AuthSession {
  token: string;
  profile: UserProfile;
}

// ─── UI / Form helpers ────────────────────────────────────────────────────────

/** Risk category badge color mapping */
export type RiskCategory = "High Risk" | "Low Risk";

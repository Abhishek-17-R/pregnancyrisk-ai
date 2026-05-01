import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export type Timestamp = bigint;
export type ProfileResult = {
    __kind__: "ok";
    ok: UserProfile;
} | {
    __kind__: "err";
    err: string;
};
export interface UpdateProfilePayload {
    username?: string;
    pregnancyMonth?: bigint;
    dateOfBirth?: string;
    name?: string;
    phone?: string;
    profileImageUrl?: string;
}
export interface PredictionResult {
    probability: number;
    trimester: string;
    riskCategory: string;
    gestationalAgeWeeks: bigint;
    timestamp: Timestamp;
    interpretation: string;
}
export type SessionToken = string;
export interface PregnancyInput {
    age: bigint;
    bmi: number;
    patientNotes?: string;
    hemoglobin: number;
    prevCSection: boolean;
    systolicBP: bigint;
    diastolicBP: bigint;
    patientName?: string;
    ancVisits: bigint;
    lmpDate?: string;
    diabetes: boolean;
    parity: bigint;
}
export type AuthResult = {
    __kind__: "ok";
    ok: {
        token: SessionToken;
        profile: UserProfile;
    };
} | {
    __kind__: "err";
    err: string;
};
export interface UserProfile {
    id: UserId;
    username?: string;
    pregnancyMonth?: bigint;
    dateOfBirth?: string;
    name?: string;
    createdAt: Timestamp;
    securityQuestion: string;
    phone?: string;
    identifier: string;
    profileImageUrl?: string;
}
export interface PredictionRecord {
    id: string;
    result: PredictionResult;
    userId: UserId;
    input: PregnancyInput;
}
export interface backendInterface {
    getPredictionHistory(token: SessionToken): Promise<{
        __kind__: "ok";
        ok: Array<PredictionRecord>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getProfile(token: SessionToken): Promise<UserProfile | null>;
    getSecurityQuestion(identifier: string): Promise<string | null>;
    login(identifier: string, passwordHash: string): Promise<AuthResult>;
    logout(token: SessionToken): Promise<void>;
    predict(patientName: string | null, patientNotes: string | null, lmpDate: string | null, age: bigint, systolicBP: bigint, diastolicBP: bigint, hemoglobin: number, bmi: number, diabetes: boolean, parity: bigint, prevCSection: boolean, ancVisits: bigint): Promise<PredictionResult>;
    register(identifier: string, passwordHash: string, securityQuestion: string, securityAnswerHash: string): Promise<AuthResult>;
    resetPasswordWithSecurityAnswer(identifier: string, securityAnswerHash: string, newPasswordHash: string): Promise<AuthResult>;
    savePrediction(token: SessionToken, patientName: string | null, patientNotes: string | null, lmpDate: string | null, age: bigint, systolicBP: bigint, diastolicBP: bigint, hemoglobin: number, bmi: number, diabetes: boolean, parity: bigint, prevCSection: boolean, ancVisits: bigint): Promise<{
        __kind__: "ok";
        ok: PredictionRecord;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateProfile(token: SessionToken, payload: UpdateProfilePayload): Promise<ProfileResult>;
}

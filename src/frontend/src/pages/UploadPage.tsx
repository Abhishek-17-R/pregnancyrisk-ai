/**
 * UploadPage.tsx — Bulk PDF Upload & Risk Prediction
 *
 * Allows clinicians to upload a PDF containing multiple patient records.
 * Extracts text client-side using pdfjs-dist, parses each row,
 * runs predictions for every row via the backend, and shows color-coded results.
 *
 * Parsing strategies (ALL run and MERGED — best result wins):
 *  1. CSV / TSV with header row
 *  2. Labeled field blocks — very permissive "Key: value" / "Key = value"
 *  3. Space-separated table rows (column alignment detection)
 *  4. Ultrasound report detection
 *  5. Raw text fallback with user guidance + "Enter manually" CTA
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useActor } from "@caffeineai/core-infrastructure";
import {
  AlertCircle,
  Baby,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Download,
  FileText,
  Info,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as pdfjsLib from "pdfjs-dist";
import { useCallback, useRef, useState } from "react";
import { createActor } from "../backend";
import { Layout } from "../components/Layout";
import { runPrediction } from "../services/backend";
import type { PredictionResult, PregnancyInput } from "../types";

// Configure the PDF.js worker — use CDN for Internet Computer compatibility
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://unpkg.com/pdfjs-dist@5.6.205/build/pdf.worker.min.mjs";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ParsedRow {
  patientName: string;
  age: number;
  systolicBP: number;
  diastolicBP: number;
  hemoglobin: number;
  bmi: number;
  diabetes: boolean;
  parity: number;
  prevCSection: boolean;
  ancVisits: number;
  /** Extracted pregnancy month (1–9) — from GA, LMP, or "Month" patterns */
  pregnancyMonth?: number;
}

interface RowResult {
  row: number;
  parsed: ParsedRow;
  result: PredictionResult;
  parseWarning?: string;
}

type ProcessingState =
  | "idle"
  | "extracting"
  | "parsing"
  | "predicting"
  | "done"
  | "error";

/** Summary of an ultrasound report */
interface UltrasoundSummary {
  patientName?: string;
  gestationalAge?: string;
  bpd?: string;
  hc?: string;
  ac?: string;
  fl?: string;
  hospital?: string;
}

// ─── Constants — Field Name Aliases (comprehensive) ───────────────────────────

/**
 * Maps every possible alias (lowercase, stripped) to a canonical field name.
 * Also handles bp_combined — caller must split "120/80" after lookup.
 */
const FIELD_ALIASES: Record<string, string> = {
  // Patient name
  name: "patientName",
  "patient name": "patientName",
  "patient s name": "patientName",
  "pt name": "patientName",
  "pt.name": "patientName",
  pt: "patientName",
  patient: "patientName",
  "full name": "patientName",

  // Age
  age: "age",
  "patient age": "age",
  "maternal age": "age",
  years: "age",
  "age years": "age",
  "age(years)": "age",
  "age (years)": "age",
  "pt age": "age",

  // Systolic BP
  systolic: "systolicBP",
  "systolic bp": "systolicBP",
  sbp: "systolicBP",
  "sys bp": "systolicBP",
  sys: "systolicBP",
  "systolic pressure": "systolicBP",
  "systolic blood pressure": "systolicBP",

  // Diastolic BP
  diastolic: "diastolicBP",
  "diastolic bp": "diastolicBP",
  dbp: "diastolicBP",
  "dia bp": "diastolicBP",
  dia: "diastolicBP",
  "diastolic pressure": "diastolicBP",
  "diastolic blood pressure": "diastolicBP",

  // Combined BP → caller splits "120/80" format
  bp: "bp_combined",
  "blood pressure": "bp_combined",
  "b.p.": "bp_combined",
  "b.p": "bp_combined",
  "bp (mmhg)": "bp_combined",
  "bp mmhg": "bp_combined",
  "blood pressure (mmhg)": "bp_combined",
  "blood pressure mmhg": "bp_combined",
  "arterial pressure": "bp_combined",
  pr: "bp_combined",

  // Hemoglobin
  hemoglobin: "hemoglobin",
  haemoglobin: "hemoglobin",
  hb: "hemoglobin",
  hgb: "hemoglobin",
  "hgb (g/dl)": "hemoglobin",
  "hb (g/dl)": "hemoglobin",
  "hemoglobin (g/dl)": "hemoglobin",
  "haemoglobin (g/dl)": "hemoglobin",
  "hb level": "hemoglobin",
  "hb%": "hemoglobin",
  "hgb%": "hemoglobin",

  // BMI
  bmi: "bmi",
  "body mass index": "bmi",
  "bmi (kg/m2)": "bmi",
  "bmi(kg/m2)": "bmi",
  "body mass index (kg/m2)": "bmi",
  "bmi kg m2": "bmi",

  // Diabetes
  diabetes: "diabetes",
  diabetic: "diabetes",
  "diabetes mellitus": "diabetes",
  dm: "diabetes",
  "diabetes (y/n)": "diabetes",
  "diabetes status": "diabetes",
  "diabetic status": "diabetes",
  "type 2 diabetes": "diabetes",
  "gestational diabetes": "diabetes",
  gdm: "diabetes",

  // Parity
  parity: "parity",
  para: "parity",
  gravida: "parity",
  gravidity: "parity",
  "number of pregnancies": "parity",
  "no of pregnancies": "parity",
  pregnancies: "parity",

  // Previous C-section
  "previous c-section": "prevCSection",
  "prev c-section": "prevCSection",
  "c-section": "prevCSection",
  cesarian: "prevCSection",
  cesarean: "prevCSection",
  caesarean: "prevCSection",
  "previous caesarean": "prevCSection",
  "c section": "prevCSection",
  cs: "prevCSection",
  lscs: "prevCSection",
  "previous cs": "prevCSection",
  prevcs: "prevCSection",
  "previous cesarean": "prevCSection",

  // ANC Visits
  "anc visits": "ancVisits",
  anc: "ancVisits",
  "antenatal visits": "ancVisits",
  "antenatal care visits": "ancVisits",
  "prenatal visits": "ancVisits",
  "number of anc visits": "ancVisits",
  "no of anc visits": "ancVisits",
  "anc visit count": "ancVisits",
  antenatal: "ancVisits",
  visits: "ancVisits",
};

// ─── Helpers — PDF Text Extraction ───────────────────────────────────────────

async function extractTextFromPdf(
  buffer: ArrayBuffer,
): Promise<{ fullText: string; lines: string[] }> {
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const allLines: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    const yGroups = new Map<number, string[]>();
    for (const item of content.items) {
      if (!("str" in item) || !item.str.trim()) continue;
      const transform = item.transform as number[];
      const y = Math.round(transform[5] / 5) * 5;
      if (!yGroups.has(y)) yGroups.set(y, []);
      yGroups.get(y)!.push(item.str);
    }

    const sortedYs = Array.from(yGroups.keys()).sort((a, b) => b - a);
    for (const y of sortedYs) {
      const lineText = yGroups.get(y)!.join(" ").trim();
      if (lineText) allLines.push(lineText);
    }
  }

  return { fullText: allLines.join("\n"), lines: allLines };
}

// ─── Helpers — Parsing Utilities ─────────────────────────────────────────────

function parseBool(val: string): boolean {
  const v = val.trim().toLowerCase();
  return ["yes", "true", "1", "positive", "y", "present"].includes(v);
}

function num(val: string): number {
  return Number.parseFloat(val.replace(/[^0-9.\-]/g, ""));
}

/**
 * Extract pregnancy month (1–9) from raw PDF text lines.
 * Looks for:
 *   - "Gestational Age: 28 weeks" or "GA: 28 wks" → weeks ÷ 4.33 → month
 *   - "Gestational Age: 7 months" → direct month
 *   - "LMP: 01/01/2025" → compute weeks from today → month
 *   - "Month: 7" or "Pregnancy Month: 5" → direct month
 */
function extractPregnancyMonth(lines: string[]): number | undefined {
  for (const line of lines) {
    const lower = line.toLowerCase();

    // "Month: 7" or "Pregnancy Month: 5" or "Month 7"
    const directMonthMatch = lower.match(
      /(?:pregnancy\s+)?month\s*[:=]?\s*(\d{1,2})\b/,
    );
    if (directMonthMatch) {
      const m = Number.parseInt(directMonthMatch[1], 10);
      if (m >= 1 && m <= 9) return m;
    }

    // Gestational Age in weeks: "GA: 28 weeks", "Gestational Age: 28 wks"
    const gaWeeksMatch = lower.match(
      /(?:gestational\s+age|ga)\s*[:=]\s*(\d+)\s*(?:weeks?|wks?)/,
    );
    if (gaWeeksMatch) {
      const weeks = Number.parseInt(gaWeeksMatch[1], 10);
      if (!Number.isNaN(weeks) && weeks > 0) {
        const month = Math.min(9, Math.max(1, Math.round(weeks / 4.33)));
        return month;
      }
    }

    // Gestational Age in months: "Gestational Age: 7 months"
    const gaMonthsMatch = lower.match(
      /(?:gestational\s+age|ga)\s*[:=]\s*(\d+)\s*months?/,
    );
    if (gaMonthsMatch) {
      const m = Number.parseInt(gaMonthsMatch[1], 10);
      if (m >= 1 && m <= 9) return m;
    }

    // LMP date: "LMP: 2024-01-15" or "Last Menstrual Period: 15/01/2024"
    const lmpMatch = lower.match(
      /(?:lmp|last\s+menstrual\s+period)\s*[:=]\s*([0-9\/\-\.]+)/,
    );
    if (lmpMatch) {
      const rawDate = lmpMatch[1].trim();
      // Try parsing common date formats
      const dateParts = rawDate.split(/[\/\-\.]/);
      let lmpDate: Date | null = null;
      if (dateParts.length === 3) {
        // Guess format: if first part > 12, it's DD/MM/YYYY
        const a = Number.parseInt(dateParts[0], 10);
        const b = Number.parseInt(dateParts[1], 10);
        const c = Number.parseInt(dateParts[2], 10);
        if (!Number.isNaN(a) && !Number.isNaN(b) && !Number.isNaN(c)) {
          if (c > 31) {
            // YYYY-MM-DD
            lmpDate = new Date(c, b - 1, a);
          } else if (a > 31) {
            lmpDate = new Date(a, b - 1, c);
          } else if (a > 12) {
            // DD/MM/YYYY
            lmpDate = new Date(c > 31 ? c : 2000 + c, b - 1, a);
          } else {
            // MM/DD/YYYY fallback
            lmpDate = new Date(c > 31 ? c : 2000 + c, a - 1, b);
          }
        }
      }
      if (lmpDate && !Number.isNaN(lmpDate.getTime())) {
        const diffMs = Date.now() - lmpDate.getTime();
        if (diffMs > 0) {
          const weeks = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 7));
          if (weeks <= 42) {
            return Math.min(9, Math.max(1, Math.round(weeks / 4.33)));
          }
        }
      }
    }
  }
  return undefined;
}

/** Normalize a key string for alias lookup */
function normalizeKey(key: string): string {
  return key
    .toLowerCase()
    .replace(/[^a-z0-9 ()%/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Resolve a raw key string to a canonical field name.
 * Returns null if not recognized.
 */
function resolveField(raw: string): string | null {
  const normalized = normalizeKey(raw);

  // Exact match
  if (FIELD_ALIASES[normalized]) return FIELD_ALIASES[normalized];

  // Partial match: alias contained in key or key contained in alias
  for (const [alias, field] of Object.entries(FIELD_ALIASES)) {
    if (normalized.includes(alias) || alias.includes(normalized)) {
      return field;
    }
  }

  // Regex-based fallback patterns
  if (/\bage\b/.test(normalized)) return "age";
  if (/\bsys(tolic)?\b|\bsbp\b/.test(normalized)) return "systolicBP";
  if (/\bdia(stolic)?\b|\bdbp\b/.test(normalized)) return "diastolicBP";
  if (/\b(blood\s*pressure|bp)\b/.test(normalized)) return "bp_combined";
  if (/hemo|haemo|\bhb\b|\bhgb\b/.test(normalized)) return "hemoglobin";
  if (/\bbmi\b|body.mass/.test(normalized)) return "bmi";
  if (/diab/.test(normalized)) return "diabetes";
  if (/\b(para|parity|gravida)\b/.test(normalized)) return "parity";
  if (/prev.*cs|lscs|csec|caesarean|cesarean|c[\s\-]section/.test(normalized))
    return "prevCSection";
  if (/\banc\b|antenatal/.test(normalized)) return "ancVisits";
  if (/\bname\b|patient/.test(normalized)) return "patientName";

  return null;
}

/**
 * Apply a resolved field + raw value to a partial record.
 * Handles bp_combined splitting ("120/80" → systolic=120, diastolic=80).
 */
function applyField(
  partial: Partial<ParsedRow>,
  field: string,
  rawVal: string,
): void {
  const cleanVal = rawVal.trim();
  if (!cleanVal) return;

  if (field === "patientName") {
    partial.patientName = cleanVal.replace(/^["']|["']$/g, "");
  } else if (field === "age") {
    const v = num(cleanVal);
    if (!Number.isNaN(v) && v > 0 && v < 120) partial.age = v;
  } else if (field === "bp_combined" || field === "systolicBP") {
    if (cleanVal.includes("/")) {
      const [s, d] = cleanVal.split("/");
      const sv = num(s);
      const dv = num(d);
      if (!Number.isNaN(sv)) partial.systolicBP = sv;
      if (!Number.isNaN(dv)) partial.diastolicBP = dv;
    } else {
      const v = num(cleanVal);
      if (!Number.isNaN(v) && v > 0) {
        if (field === "systolicBP") partial.systolicBP = v;
        else partial.systolicBP = v; // single number for bp_combined → systolic
      }
    }
  } else if (field === "diastolicBP") {
    const v = num(cleanVal);
    if (!Number.isNaN(v)) partial.diastolicBP = v;
  } else if (field === "hemoglobin") {
    const v = num(cleanVal);
    if (!Number.isNaN(v)) partial.hemoglobin = v;
  } else if (field === "bmi") {
    const v = num(cleanVal);
    if (!Number.isNaN(v)) partial.bmi = v;
  } else if (field === "diabetes") {
    partial.diabetes = parseBool(cleanVal);
  } else if (field === "parity") {
    const v = num(cleanVal);
    if (!Number.isNaN(v)) partial.parity = v;
  } else if (field === "prevCSection") {
    partial.prevCSection = parseBool(cleanVal);
  } else if (field === "ancVisits") {
    const v = num(cleanVal);
    if (!Number.isNaN(v)) partial.ancVisits = v;
  }
}

/** Count how many clinical fields (excluding name) a partial record has */
function fieldCount(partial: Partial<ParsedRow>): number {
  let n = 0;
  if (partial.age !== undefined) n++;
  if (partial.systolicBP !== undefined) n++;
  if (partial.diastolicBP !== undefined) n++;
  if (partial.hemoglobin !== undefined) n++;
  if (partial.bmi !== undefined) n++;
  if (partial.diabetes !== undefined) n++;
  if (partial.parity !== undefined) n++;
  if (partial.prevCSection !== undefined) n++;
  if (partial.ancVisits !== undefined) n++;
  return n;
}

/** Merge two partial records — b overwrites only defined fields of a */
function mergePartials(
  a: Partial<ParsedRow>,
  b: Partial<ParsedRow>,
): Partial<ParsedRow> {
  const result: Partial<ParsedRow> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (v !== undefined) (result as Record<string, unknown>)[k] = v;
  }
  return result;
}

/** Build a complete ParsedRow filling in defaults for optional missing fields */
function buildRow(
  partial: Partial<ParsedRow>,
  fallbackName: string,
): { row: ParsedRow; warning?: string } {
  const warnings: string[] = [];
  if (!partial.hemoglobin || Number.isNaN(partial.hemoglobin)) {
    partial.hemoglobin = 11.5;
    warnings.push("hemoglobin defaulted to 11.5");
  }
  if (!partial.bmi || Number.isNaN(partial.bmi)) {
    partial.bmi = 22.0;
    warnings.push("BMI defaulted to 22.0");
  }
  if (partial.parity === undefined || Number.isNaN(partial.parity as number)) {
    partial.parity = 0;
  }
  if (
    partial.ancVisits === undefined ||
    Number.isNaN(partial.ancVisits as number)
  ) {
    partial.ancVisits = 4;
  }

  return {
    row: {
      patientName: partial.patientName || fallbackName,
      age: partial.age ?? 0,
      systolicBP: partial.systolicBP ?? 0,
      diastolicBP: partial.diastolicBP ?? 0,
      hemoglobin: partial.hemoglobin,
      bmi: partial.bmi,
      diabetes: partial.diabetes ?? false,
      parity: partial.parity,
      prevCSection: partial.prevCSection ?? false,
      ancVisits: partial.ancVisits,
      pregnancyMonth: partial.pregnancyMonth,
    },
    warning: warnings.length > 0 ? warnings.join(", ") : undefined,
  };
}

// ─── Parsing Strategies ───────────────────────────────────────────────────────

/**
 * Strategy 0: MatriCare format — detects and parses the app's own exported PDFs.
 *
 * Handles two sub-formats:
 *   A) "Parsed Report Summary" export from exportPdf() in UploadPage:
 *      Lines like: "Age: 32 years", "Blood Pressure: 120/80 mmHg",
 *                  "Hemoglobin: 11.2 g/dL", "BMI: 24.5 kg/m²",
 *                  "Diabetes: No", "Parity: 2", "Prev C-Section: No",
 *                  "ANC Visits: 6"
 *
 *   B) "EXTRACTED VITALS" section from ReportPage's downloadPDF output:
 *      Lines like: "Age (years): 29", "Systolic BP (mmHg): 138",
 *                  "Diastolic BP (mmHg): 88", "Hemoglobin (g/dL): 10.8",
 *                  "BMI (kg/m²): 27.3", "Blood Sugar (mmol/L): 7.4",
 *                  "Body Temp (°F): 98.6", "Heart Rate (bpm): 86",
 *                  "Diabetes: No", "Previous complications: Yes"
 *
 * Returns null if MatriCare markers are not found.
 */
function parseMatriCareSummaryFormat(
  lines: string[],
): { rows: ParsedRow[]; warnings: Map<number, string> } | null {
  const fullText = lines.join("\n").toLowerCase();

  // Detection: must contain at least one MatriCare signature
  const isMatriCare =
    fullText.includes("parsed report summary") ||
    fullText.includes("pregnancyrisk ai") ||
    fullText.includes("extracted vitals") ||
    fullText.includes("matricare");

  if (!isMatriCare) return null;

  // Additional field aliases specific to MatriCare formats
  const MATRICARE_ALIASES: Record<string, string> = {
    // Sub-format B (EXTRACTED VITALS) — keys with units in parens
    "age (years)": "age",
    "systolic bp (mmhg)": "systolicBP",
    "diastolic bp (mmhg)": "diastolicBP",
    "hemoglobin (g/dl)": "hemoglobin",
    "bmi (kg/m\u00b2)": "bmi", // kg/m²
    "bmi (kg/m2)": "bmi",
    "blood sugar (mmol/l)": "bloodSugar",
    "blood sugar": "bloodSugar",
    "body temp (\u00b0f)": "bodyTemp",
    "body temp (f)": "bodyTemp",
    "body temp": "bodyTemp",
    "heart rate (bpm)": "heartRate",
    "heart rate": "heartRate",
    "previous complications": "prevComplications",

    // Sub-format A (Parsed Report Summary) — clean labels
    "blood pressure": "bp_combined",
    "prev c-section": "prevCSection",
    "previous c-section": "prevCSection",
    "anc visits": "ancVisits",
    hemoglobin: "hemoglobin",
    diabetes: "diabetes",
    parity: "parity",
    bmi: "bmi",
    age: "age",
    name: "patientName",
    patient: "patientName",
  };

  /** Resolve a key using MatriCare aliases first, then fall back to global */
  function resolveMatriCareField(raw: string): string | null {
    const normalized = raw
      .toLowerCase()
      .replace(/[^a-z0-9 ()%/²°\-\.]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (MATRICARE_ALIASES[normalized]) return MATRICARE_ALIASES[normalized];

    // Try stripping unit suffixes and retrying
    const stripped = normalized.replace(/\s*\(.*?\)\s*$/, "").trim();
    if (stripped !== normalized && MATRICARE_ALIASES[stripped])
      return MATRICARE_ALIASES[stripped];

    // Fall back to global resolver
    return resolveField(raw);
  }

  const rows: ParsedRow[] = [];
  const warnings: Map<number, string> = new Map();
  let current: Partial<ParsedRow> = {};
  let hasAnyField = false;
  let patientCount = 0;

  // Pattern: "Label: value" where label may contain spaces, parens, degree signs
  // Handles both "Age: 32 years" and "Systolic BP (mmHg): 138"
  const kvLine = /^([A-Za-z][A-Za-z0-9 .,()\-\/²°]*?)\s*:\s*(.+)$/;

  const flushRecord = () => {
    if (!hasAnyField) return;
    const fc = fieldCount(current);
    // Accept if we got age OR systolicBP OR at least 2 other fields
    if (current.age === undefined && current.systolicBP === undefined && fc < 2)
      return;
    patientCount++;
    const { row, warning } = buildRow(current, `Patient ${patientCount}`);
    rows.push(row);
    if (warning) warnings.set(patientCount, warning);
    current = {};
    hasAnyField = false;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const lower = trimmed.toLowerCase();

    // Patient name line: "1. Jane Doe" or "Patient: Jane Doe" pattern
    // In exportPdf() format, patient names appear as "1. <name>" before the fields
    const numberedPatient = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (numberedPatient) {
      const possibleName = numberedPatient[2].trim();
      // Only treat as a patient separator if it looks like a name (not a value)
      // Names typically don't contain numbers or % or /
      if (
        possibleName.length > 1 &&
        !/[0-9%\/]/.test(possibleName) &&
        // Skip lines that are clearly risk labels e.g. "1. High Risk • 72.3%"
        !possibleName.toLowerCase().includes("risk") &&
        !possibleName.toLowerCase().includes("%")
      ) {
        flushRecord();
        current = { patientName: possibleName };
        hasAnyField = false;
        continue;
      }
    }

    // Detect section markers that indicate a new patient section starts
    if (
      lower.includes("parsed report summary") ||
      lower.includes("extracted vitals")
    ) {
      // These are section headers, not data — flush any current record
      if (hasAnyField) flushRecord();
      continue;
    }

    // Skip pure header/title lines
    if (
      lower.includes("pregnancyrisk ai") ||
      lower.includes("generated by") ||
      lower.includes("generated:") ||
      lower.includes("patient analyzed") ||
      lower.includes("patients analyzed") ||
      lower.startsWith("risk category") ||
      lower.startsWith("confidence")
    ) {
      continue;
    }

    // Key-value line parsing
    const match = trimmed.match(kvLine);
    if (!match) continue;

    const rawKey = match[1].trim();
    const rawVal = match[2].trim();
    if (!rawVal) continue;

    const field = resolveMatriCareField(rawKey);
    if (!field) continue;

    // "age" signals a new patient record only if we already have data
    if (field === "age" && hasAnyField && current.age !== undefined) {
      flushRecord();
    }

    // Apply the field to the current record
    // Handle MatriCare-specific fields not in ParsedRow
    if (
      field === "bloodSugar" ||
      field === "bodyTemp" ||
      field === "heartRate" ||
      field === "prevComplications"
    ) {
      // These are extra fields — we still count them as "any field found" to
      // validate this is a real MatriCare record, but don't store in ParsedRow
      hasAnyField = true;
      // Map bloodSugar loosely to diabetes flag if available
      continue;
    }

    applyField(current, field, rawVal);
    hasAnyField = true;
  }

  // Flush the last record
  flushRecord();

  return rows.length > 0 ? { rows, warnings } : null;
}

/**
 * Strategy 1: CSV / TSV with header row.
 */
function parseCsvStrategy(
  lines: string[],
): { rows: ParsedRow[]; warnings: Map<number, string> } | null {
  if (lines.length < 2) return null;

  const firstLine = lines[0];
  const delim = firstLine.includes("\t")
    ? "\t"
    : firstLine.includes(";")
      ? ";"
      : ",";

  const rawHeaders = firstLine.split(delim).map((h) => h.trim());
  if (rawHeaders.length < 3) return null;

  const colMap: Map<number, string> = new Map();
  let nameColIndex = -1;

  for (let i = 0; i < rawHeaders.length; i++) {
    const field = resolveField(rawHeaders[i]);
    if (field) {
      colMap.set(i, field);
      if (field === "patientName") nameColIndex = i;
    }
  }

  const resolvedFields = Array.from(colMap.values());
  const hasAge = resolvedFields.includes("age");
  const hasSys =
    resolvedFields.includes("systolicBP") ||
    resolvedFields.includes("bp_combined");
  if (!hasAge && !hasSys) return null;

  const rows: ParsedRow[] = [];
  const warnings: Map<number, string> = new Map();

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(delim).map((c) => c.trim());
    if (cols.length < 2) continue;

    const firstCol = cols[0] ?? "";
    if (
      /[a-zA-Z]{3,}/.test(firstCol) &&
      !/^\d/.test(firstCol) &&
      nameColIndex !== 0
    )
      continue;

    const partial: Partial<ParsedRow> = {};
    for (const [colIdx, field] of colMap) {
      const val = cols[colIdx] ?? "";
      applyField(partial, field, val);
    }

    if (fieldCount(partial) >= 1) {
      const rowNum = rows.length + 1;
      const { row, warning } = buildRow(partial, `Patient ${rowNum}`);
      rows.push(row);
      if (warning) warnings.set(rowNum, warning);
    }
  }

  return rows.length > 0 ? { rows, warnings } : null;
}

/**
 * Strategy 2: Labeled field blocks — very permissive.
 *
 * Scans every line for patterns like:
 *   "Key: value", "Key = value", "Key : value"
 * Uses "age" field appearance to start new patient records.
 * Accepts records with even a single extracted field.
 */
function parseLabeledStrategy(
  lines: string[],
): { rows: ParsedRow[]; warnings: Map<number, string> } | null {
  const rows: ParsedRow[] = [];
  const warnings: Map<number, string> = new Map();
  let current: Partial<ParsedRow> = {};
  let hasAnyField = false;

  const flushRecord = () => {
    if (!hasAnyField) return;
    // Accept record if it has age OR systolicBP OR at least 2 other fields
    const fc = fieldCount(current);
    if (current.age === undefined && current.systolicBP === undefined && fc < 2)
      return;
    const rowNum = rows.length + 1;
    const { row, warning } = buildRow(current, `Patient ${rowNum}`);
    rows.push(row);
    if (warning) warnings.set(rowNum, warning);
  };

  for (const line of lines) {
    // Very permissive regex: matches "anything before colon/equals = value"
    // Allows keys like "Blood Pressure", "Hemoglobin (g/dL)", "B.P."
    // Value may contain "/" (for "120/80"), spaces, letters (for "Yes"/"No")
    const kvPattern =
      /([A-Za-z][A-Za-z0-9 .,()\-\/]*?)\s*[:=]\s*([^\n:=,;|]{1,60}?)(?=\s*(?:[A-Za-z][A-Za-z0-9 .,()\-\/]*?\s*[:=]|$))/g;

    let match: RegExpExecArray | null;
    let foundAnyKV = false;

    // biome-ignore lint/suspicious/noAssignInExpressions:
    while ((match = kvPattern.exec(line)) !== null) {
      const rawKey = match[1].trim();
      const rawVal = match[2].trim();
      if (!rawVal) continue;

      const field = resolveField(rawKey);
      if (!field) continue;

      foundAnyKV = true;

      // When a new "age" field appears → flush previous record and start fresh
      if (field === "age") {
        flushRecord();
        current = {};
        hasAnyField = false;
      }

      applyField(current, field, rawVal);
      hasAnyField = true;
    }

    // Also handle "Patient Jane Doe" / "Name John Smith" without colon
    if (!foundAnyKV && !current.patientName) {
      const nameMatch = line.match(
        /^(?:name|patient|pt)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
      );
      if (nameMatch) {
        current.patientName = nameMatch[1];
        hasAnyField = true;
      }
    }
  }

  flushRecord();
  return rows.length > 0 ? { rows, warnings } : null;
}

/**
 * Strategy 2b: Line-by-line labeled parse (simpler fallback).
 * Tries one key:value per line — handles simple antenatal reports.
 */
function parseLineByLineLabeled(
  lines: string[],
): { rows: ParsedRow[]; warnings: Map<number, string> } | null {
  const partials: Partial<ParsedRow>[] = [];
  let current: Partial<ParsedRow> = {};
  let hasAnyField = false;

  const singleKV = /^([A-Za-z][A-Za-z0-9 .,()\-\/]*?)\s*[:=]\s*(.+)$/;

  for (const line of lines) {
    const trimmed = line.trim();
    const match = trimmed.match(singleKV);
    if (!match) continue;

    const rawKey = match[1].trim();
    const rawVal = match[2].trim();
    const field = resolveField(rawKey);
    if (!field) continue;

    // New record boundary: "age" field signals a new patient
    if (field === "age") {
      if (hasAnyField && fieldCount(current) > 0) {
        partials.push(current);
        current = {};
        hasAnyField = false;
      }
    }

    applyField(current, field, rawVal);
    hasAnyField = true;
  }

  if (hasAnyField && fieldCount(current) > 0) partials.push(current);
  if (partials.length === 0) return null;

  const rows: ParsedRow[] = [];
  const warnings: Map<number, string> = new Map();
  for (const partial of partials) {
    const fc = fieldCount(partial);
    if (fc < 1) continue;
    const rowNum = rows.length + 1;
    const { row, warning } = buildRow(partial, `Patient ${rowNum}`);
    rows.push(row);
    if (warning) warnings.set(rowNum, warning);
  }

  return rows.length > 0 ? { rows, warnings } : null;
}

/**
 * Strategy 3: Space-separated table with positional column detection.
 */
function parseSpaceTableStrategy(
  lines: string[],
): { rows: ParsedRow[]; warnings: Map<number, string> } | null {
  let headerLineIdx = -1;
  let colPositions: { field: string; start: number; end: number }[] = [];

  for (let i = 0; i < Math.min(lines.length, 10); i++) {
    const words = lines[i].split(/\s{2,}/);
    if (words.length < 3) continue;

    const mappings: { word: string; field: string; idx: number }[] = [];
    for (let j = 0; j < words.length; j++) {
      const field = resolveField(words[j]);
      if (field) mappings.push({ word: words[j], field, idx: j });
    }

    if (mappings.length >= 3) {
      headerLineIdx = i;
      let pos = 0;
      colPositions = words
        .map((word) => {
          const start = pos;
          pos += word.length + 2;
          const field = resolveField(word) ?? "";
          return { field, start, end: pos };
        })
        .filter((c) => c.field);
      break;
    }
  }

  if (headerLineIdx === -1 || colPositions.length < 3) return null;

  const rows: ParsedRow[] = [];
  const warnings: Map<number, string> = new Map();

  for (let i = headerLineIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const words = line.split(/\s{2,}/);
    if (words.length < 3) continue;

    if (words.filter((w) => /^[a-zA-Z]{3,}$/.test(w)).length > words.length / 2)
      continue;

    const partial: Partial<ParsedRow> = {};
    colPositions.forEach((col, idx) => {
      const val = (words[idx] ?? "").trim();
      if (!val || !col.field) return;
      applyField(partial, col.field, val);
    });

    if (fieldCount(partial) >= 1) {
      const rowNum = rows.length + 1;
      const { row, warning } = buildRow(partial, `Patient ${rowNum}`);
      rows.push(row);
      if (warning) warnings.set(rowNum, warning);
    }
  }

  return rows.length > 0 ? { rows, warnings } : null;
}

// ─── Ultrasound Detection ─────────────────────────────────────────────────────

const ULTRASOUND_KEYWORDS = [
  "bpd",
  "biparietal",
  "hc",
  "head circumference",
  "ac",
  "abdominal circumference",
  "fl",
  "femur",
  "femur length",
  "gestational age",
  "ultrasound",
  "obstetric",
  "biometry",
  "obstetrical",
  "usg",
  "sonography",
  "fetal",
  "foetal",
];

function detectUltrasound(lines: string[]): UltrasoundSummary | null {
  const fullTextLower = lines.join(" ").toLowerCase();
  const matchCount = ULTRASOUND_KEYWORDS.filter((kw) =>
    fullTextLower.includes(kw),
  ).length;
  if (matchCount < 2) return null;

  const summary: UltrasoundSummary = {};

  for (const line of lines) {
    const lower = line.toLowerCase().trim();

    // Patient name
    if (!summary.patientName) {
      const nameMatch = line.match(
        /(?:patient|name|pt)[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
      );
      if (nameMatch) summary.patientName = nameMatch[1];
    }

    // Gestational age
    if (!summary.gestationalAge) {
      const gaMatch = line.match(
        /(?:gestational age|ga)[:\s]+([0-9]+\s*(?:weeks?|wks?)[^,\n]*)/i,
      );
      if (gaMatch) summary.gestationalAge = gaMatch[1].trim();
    }

    // Hospital
    if (!summary.hospital && lower.includes("hospital")) {
      summary.hospital = line
        .trim()
        .replace(/[^a-zA-Z0-9' ]/g, " ")
        .trim();
    }

    // Biometry measurements
    if (!summary.bpd && /\bbpd\b/i.test(lower)) {
      const m = line.match(/bpd[:\s]+([0-9.]+\s*(?:mm|cm)?)/i);
      if (m) summary.bpd = m[1].trim();
    }
    if (!summary.hc && /\bhc\b/i.test(lower)) {
      const m = line.match(/\bhc[:\s]+([0-9.]+\s*(?:mm|cm)?)/i);
      if (m) summary.hc = m[1].trim();
    }
    if (!summary.ac && /\bac\b/i.test(lower)) {
      const m = line.match(/\bac[:\s]+([0-9.]+\s*(?:mm|cm)?)/i);
      if (m) summary.ac = m[1].trim();
    }
    if (!summary.fl && /\bfl\b/i.test(lower)) {
      const m = line.match(/\bfl[:\s]+([0-9.]+\s*(?:mm|cm)?)/i);
      if (m) summary.fl = m[1].trim();
    }
  }

  return summary;
}

// ─── Master Parser — runs ALL strategies, merges best result ─────────────────

function parseStructuredData(lines: string[]): {
  rows: ParsedRow[];
  warnings: Map<number, string>;
  strategy: string;
  ultrasound?: UltrasoundSummary;
  pregnancyMonth?: number;
} | null {
  // Extract pregnancy month from full text (used across all strategies)
  const pregnancyMonth = extractPregnancyMonth(lines);

  // Strategy 0 — MatriCare format (runs FIRST, short-circuits if found)
  const matricare = parseMatriCareSummaryFormat(lines);
  if (matricare && matricare.rows.length > 0) {
    // Attach pregnancyMonth to all rows if not already set
    const rows = matricare.rows.map((r) => ({
      ...r,
      pregnancyMonth: r.pregnancyMonth ?? pregnancyMonth,
    }));
    return {
      rows,
      warnings: matricare.warnings,
      strategy: "MatriCare report",
      ultrasound: detectUltrasound(lines) ?? undefined,
      pregnancyMonth,
    };
  }

  // Try ultrasound detection first
  const ultrasound = detectUltrasound(lines);

  // Run ALL strategies — never bail early
  const csv = parseCsvStrategy(lines);
  const labeled = parseLabeledStrategy(lines);
  const lineByLine = parseLineByLineLabeled(lines);
  const spaced = parseSpaceTableStrategy(lines);

  // Collect all results and pick the one with the most total extracted fields
  const candidates = [
    csv ? { ...csv, strategy: "CSV/TSV with header row" } : null,
    labeled ? { ...labeled, strategy: "Labeled field format" } : null,
    lineByLine
      ? { ...lineByLine, strategy: "Line-by-line labeled format" }
      : null,
    spaced ? { ...spaced, strategy: "Space-separated table" } : null,
  ].filter(Boolean) as Array<{
    rows: ParsedRow[];
    warnings: Map<number, string>;
    strategy: string;
  }>;

  if (candidates.length === 0) {
    // No strategy found structured data
    if (ultrasound)
      return {
        rows: [],
        warnings: new Map(),
        strategy: "ultrasound",
        ultrasound,
        pregnancyMonth,
      };
    return null;
  }

  // Merge candidates: start with best (most total fields), then supplement
  const best = candidates.reduce((prev, cur) => {
    const prevTotal = prev.rows.reduce((s, r) => s + fieldCount(r), 0);
    const curTotal = cur.rows.reduce((s, r) => s + fieldCount(r), 0);
    return curTotal > prevTotal ? cur : prev;
  });

  // If multiple strategies found rows, try merging per-patient records
  const mergedRows = [...best.rows];
  const mergedWarnings = new Map(best.warnings);
  const strategies = [best.strategy];

  for (const candidate of candidates) {
    if (candidate === best) continue;
    if (candidate.rows.length !== best.rows.length) continue;
    strategies.push(candidate.strategy);
    for (let i = 0; i < candidate.rows.length; i++) {
      const merged = mergePartials(mergedRows[i], candidate.rows[i]);
      const { row, warning } = buildRow(merged, mergedRows[i].patientName);
      mergedRows[i] = row;
      if (warning) mergedWarnings.set(i + 1, warning);
    }
  }

  // Attach pregnancyMonth to all rows where not already extracted
  const finalRows = mergedRows.map((r) => ({
    ...r,
    pregnancyMonth: r.pregnancyMonth ?? pregnancyMonth,
  }));

  return {
    rows: finalRows,
    warnings: mergedWarnings,
    strategy: strategies.join(" + "),
    ultrasound: ultrasound ?? undefined,
    pregnancyMonth,
  };
}

// ─── Helpers — PDF Export ─────────────────────────────────────────────────────

/**
 * Exports extracted patient data and risk predictions as a professional PDF.
 * Uses jsPDF A4 portrait layout with a warm rose-pink header matching ReportPage.
 */
function exportPdf(results: RowResult[], filename: string): void {
  // Dynamically import jsPDF to keep the bundle lean
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 16;
    const contentW = pageW - margin * 2;
    const now = new Date();
    const timestamp = now.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    // ── Header bar ────────────────────────────────────────────────────────────
    doc.setFillColor(210, 100, 120); // warm rose pink — matches ReportPage
    doc.rect(0, 0, pageW, 28, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("PregnancyRisk AI — Extracted Patient Data", margin, 12);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated: ${timestamp}`, margin, 21);
    doc.text(
      `${results.length} patient${results.length !== 1 ? "s" : ""} analyzed`,
      pageW - margin,
      21,
      { align: "right" },
    );

    // ── Section title ─────────────────────────────────────────────────────────
    let y = 38;
    doc.setTextColor(60, 40, 50);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Parsed Report Summary", margin, y);
    y += 8;

    // ── Per-patient records ───────────────────────────────────────────────────
    results.forEach((r, idx) => {
      // Start new page if too close to bottom
      if (y > pageH - 60) {
        doc.addPage();
        y = 20;
      }

      const isHigh = r.result.riskCategory === "High Risk";

      // Patient header row
      doc.setFillColor(
        isHigh ? 252 : 236,
        isHigh ? 235 : 252,
        isHigh ? 237 : 240,
      );
      doc.roundedRect(margin, y, contentW, 10, 2, 2, "F");

      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(60, 40, 50);
      doc.text(`${idx + 1}. ${r.parsed.patientName}`, margin + 3, y + 6.5);

      // Risk badge (colored text on right)
      doc.setTextColor(isHigh ? 180 : 40, isHigh ? 40 : 140, isHigh ? 50 : 80);
      doc.setFontSize(9);
      doc.text(
        `${r.result.riskCategory}  •  ${(r.result.probability * 100).toFixed(1)}%`,
        pageW - margin - 3,
        y + 6.5,
        { align: "right" },
      );

      y += 13;

      // Clinical parameters table
      const fields: [string, string][] = [
        ["Age", `${r.parsed.age} years`],
        [
          "Blood Pressure",
          `${r.parsed.systolicBP}/${r.parsed.diastolicBP} mmHg`,
        ],
        ["Hemoglobin", `${r.parsed.hemoglobin.toFixed(1)} g/dL`],
        ["BMI", `${r.parsed.bmi.toFixed(1)} kg/m²`],
        ["Diabetes", r.parsed.diabetes ? "Yes" : "No"],
        ["Parity", `${r.parsed.parity}`],
        ["Previous C-Section", r.parsed.prevCSection ? "Yes" : "No"],
        ["ANC Visits", `${r.parsed.ancVisits}`],
      ];

      const colW = contentW / 2;
      const rowH = 7;

      fields.forEach(([label, value], fi) => {
        const colX = fi % 2 === 0 ? margin : margin + colW;
        const rowY = y + Math.floor(fi / 2) * rowH;

        // Alternating zebra rows
        if (Math.floor(fi / 2) % 2 === 0) {
          doc.setFillColor(250, 245, 248);
          doc.rect(colX, rowY, colW, rowH, "F");
        }

        doc.setFontSize(8.5);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(120, 90, 100);
        doc.text(label, colX + 3, rowY + 4.8);

        doc.setFont("helvetica", "bold");
        doc.setTextColor(50, 30, 40);
        doc.text(value, colX + colW - 3, rowY + 4.8, { align: "right" });
      });

      y += Math.ceil(fields.length / 2) * rowH + 4;

      // Parse warning note (if any)
      if (r.parseWarning) {
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(160, 120, 50);
        doc.text(`⚠ Defaults applied: ${r.parseWarning}`, margin + 2, y);
        y += 5;
      }

      y += 4; // gap between patients
    });

    // ── Footer ────────────────────────────────────────────────────────────────
    doc.setFillColor(245, 235, 238);
    doc.rect(0, pageH - 14, pageW, 14, "F");
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 100, 115);
    doc.text("Generated by PregnancyRisk AI", margin, pageH - 5.5);
    doc.text(timestamp, pageW - margin, pageH - 5.5, { align: "right" });

    doc.save(filename);
  });
}

// ─── Sub-Components ───────────────────────────────────────────────────────────

function FormatGuide() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-5 space-y-3"
      data-ocid="upload.format_guide"
    >
      <div className="flex items-center gap-2 text-primary font-semibold text-sm">
        <Info className="w-4 h-4 shrink-0" />
        Accepted PDF Formats
      </div>
      <div className="grid sm:grid-cols-2 gap-4 text-sm text-muted-foreground">
        <div className="space-y-1.5">
          <p className="font-medium text-foreground">CSV / TSV with headers</p>
          <code className="text-xs bg-muted rounded px-2 py-1 block font-mono leading-relaxed whitespace-pre">
            {`Name,Age,BP,Hb,BMI,Diabetes
Jane Doe,28,120/80,11.5,24,No
Mary Smith,32,135/90,10.2,27,Yes`}
          </code>
        </div>
        <div className="space-y-1.5">
          <p className="font-medium text-foreground">Labeled field blocks</p>
          <code className="text-xs bg-muted rounded px-2 py-1 block font-mono leading-relaxed whitespace-pre">
            {`Name: Uma
Age: 32
Blood Pressure: 150/90
Hemoglobin: 9.8
BMI: 28
Diabetes: Yes`}
          </code>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Supported field names:{" "}
        <span className="font-mono">
          Name / Patient / Patient Name, Age / Maternal Age, BP / Blood Pressure
          / B.P., Systolic / SBP, Diastolic / DBP, Hemoglobin / Hb /
          Haemoglobin, BMI, Diabetes / DM / Diabetic, Parity / Para / Gravida,
          C-Section / LSCS / Caesarean, ANC / ANC Visits / Antenatal Visits
        </span>
      </p>
    </motion.div>
  );
}

/** Collapsible raw text display */
function RawTextPanel({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="elevation-card overflow-hidden rounded-xl"
      data-ocid="upload.editor"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 border-b border-border bg-muted/40 hover:bg-muted/60 transition-colors"
        data-ocid="upload.toggle"
      >
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wide">
          View extracted PDF text (for debugging)
        </span>
        <span className="text-muted-foreground">
          {open ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </span>
      </button>
      {open && (
        <ScrollArea className="h-64">
          <pre className="p-4 text-xs font-mono text-foreground whitespace-pre-wrap break-words leading-relaxed">
            {text || "(no readable text found in PDF)"}
          </pre>
        </ScrollArea>
      )}
    </div>
  );
}

/** Ultrasound report summary card */
function UltrasoundCard({
  summary,
  onGoToPredict,
}: {
  summary: UltrasoundSummary;
  onGoToPredict: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-accent/30 bg-accent/5 px-6 py-5 space-y-4"
      data-ocid="upload.ultrasound_card"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
          <FileText className="w-4 h-4 text-accent" />
        </div>
        <div>
          <p className="font-semibold text-foreground">
            Obstetric Ultrasound Report Detected
          </p>
          <p className="text-sm text-muted-foreground mt-0.5">
            This looks like an ultrasound report. Measurements have been noted
            below. Please use the manual prediction form to enter clinical data
            (Age, Blood Pressure, etc.) for risk classification.
          </p>
        </div>
      </div>

      {/* Extracted measurements */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
        {summary.patientName && (
          <div className="bg-card rounded-lg px-3 py-2 border border-border">
            <p className="text-xs text-muted-foreground">Patient</p>
            <p className="font-medium text-foreground truncate">
              {summary.patientName}
            </p>
          </div>
        )}
        {summary.gestationalAge && (
          <div className="bg-card rounded-lg px-3 py-2 border border-border">
            <p className="text-xs text-muted-foreground">Gestational Age</p>
            <p className="font-medium text-foreground">
              {summary.gestationalAge}
            </p>
          </div>
        )}
        {summary.hospital && (
          <div className="bg-card rounded-lg px-3 py-2 border border-border">
            <p className="text-xs text-muted-foreground">Hospital</p>
            <p className="font-medium text-foreground truncate">
              {summary.hospital}
            </p>
          </div>
        )}
        {summary.bpd && (
          <div className="bg-card rounded-lg px-3 py-2 border border-border">
            <p className="text-xs text-muted-foreground">BPD</p>
            <p className="font-medium font-mono text-foreground">
              {summary.bpd}
            </p>
          </div>
        )}
        {summary.hc && (
          <div className="bg-card rounded-lg px-3 py-2 border border-border">
            <p className="text-xs text-muted-foreground">HC</p>
            <p className="font-medium font-mono text-foreground">
              {summary.hc}
            </p>
          </div>
        )}
        {summary.ac && (
          <div className="bg-card rounded-lg px-3 py-2 border border-border">
            <p className="text-xs text-muted-foreground">AC</p>
            <p className="font-medium font-mono text-foreground">
              {summary.ac}
            </p>
          </div>
        )}
        {summary.fl && (
          <div className="bg-card rounded-lg px-3 py-2 border border-border">
            <p className="text-xs text-muted-foreground">FL</p>
            <p className="font-medium font-mono text-foreground">
              {summary.fl}
            </p>
          </div>
        )}
      </div>

      <Button onClick={onGoToPredict} data-ocid="upload.go_to_predict_button">
        <ClipboardList className="w-4 h-4 mr-2" />
        Go to prediction form
      </Button>
    </motion.div>
  );
}

/** "No data detected" fallback with manual entry CTA */
function NoDataFallback({
  rawText,
  onGoToPredict,
}: {
  rawText: string;
  onGoToPredict: () => void;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      data-ocid="upload.empty_state"
      className="space-y-4"
    >
      <div className="rounded-xl border border-amber-300/50 bg-amber-50/50 dark:bg-amber-900/20 px-5 py-4 space-y-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <p className="font-semibold text-foreground">
            Could not automatically read your PDF data
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          We couldn't automatically read your PDF data. You can check the
          extracted text below, or enter your patient data manually.
        </p>
        <ul className="text-sm text-muted-foreground list-disc list-inside space-y-0.5 pl-1">
          <li>PDF may contain scanned images (not machine-readable text)</li>
          <li>Data may be in an unusual layout or merged cells</li>
          <li>Field names may differ from expected aliases</li>
        </ul>
        <div className="pt-1 space-y-2">
          <p className="text-xs text-muted-foreground font-medium">
            Accepted field name examples:{" "}
            <span className="font-mono">
              Name, Age, BP / Blood Pressure, Hemoglobin / Hb, BMI, Diabetes,
              Parity / Para, C-Section / LSCS, ANC Visits
            </span>
          </p>
          <Button
            onClick={onGoToPredict}
            variant="outline"
            data-ocid="upload.manual_entry_button"
          >
            <ClipboardList className="w-4 h-4 mr-2" />
            Enter data manually
          </Button>
        </div>
      </div>

      <RawTextPanel text={rawText} />
    </motion.section>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function UploadPage() {
  const { actor } = useActor(createActor);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [processingState, setProcessingState] =
    useState<ProcessingState>("idle");
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [strategyUsed, setStrategyUsed] = useState<string | null>(null);
  const [rowResults, setRowResults] = useState<RowResult[]>([]);
  const [parseWarnings, setParseWarnings] = useState<Map<number, string>>(
    new Map(),
  );
  const [rawText, setRawText] = useState<string | null>(null);
  const [ultrasoundSummary, setUltrasoundSummary] =
    useState<UltrasoundSummary | null>(null);
  const [showNoData, setShowNoData] = useState(false);
  const [extractedPregnancyMonth, setExtractedPregnancyMonth] = useState<
    number | undefined
  >(undefined);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Navigation helper — go to /predict
  const goToPredict = () => {
    window.location.href = "/predict";
  };

  // ── File selection ─────────────────────────────────────────────────────────

  const handleFileSelect = useCallback((file: File) => {
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      setErrorMessage(
        "Only PDF files are accepted. Please upload a .pdf file.",
      );
      return;
    }
    setErrorMessage(null);
    setSelectedFile(file);
    setRowResults([]);
    setRawText(null);
    setUltrasoundSummary(null);
    setShowNoData(false);
    setExtractedPregnancyMonth(undefined);
    setProcessingState("idle");
    setProgress(0);
    setStrategyUsed(null);
    setParseWarnings(new Map());
  }, []);

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  // ── Processing pipeline ────────────────────────────────────────────────────

  const processFile = useCallback(async () => {
    if (!selectedFile || !actor) return;

    setRowResults([]);
    setRawText(null);
    setUltrasoundSummary(null);
    setShowNoData(false);
    setExtractedPregnancyMonth(undefined);
    setErrorMessage(null);
    setProgress(0);
    setStrategyUsed(null);
    setParseWarnings(new Map());

    try {
      // Step 1 — Extract text
      setProcessingState("extracting");
      setProgressLabel("Extracting text from PDF…");
      setProgress(10);
      const buffer = await selectedFile.arrayBuffer();
      const { fullText, lines } = await extractTextFromPdf(buffer);
      setRawText(fullText.trim() || "");
      setProgress(35);

      // Step 2 — Parse structured data (ALL strategies, merged)
      setProcessingState("parsing");
      setProgressLabel("Detecting data format and parsing patient records…");
      const parsed = parseStructuredData(lines);
      setProgress(55);

      // Handle ultrasound-only result
      if (parsed?.strategy === "ultrasound" && parsed.rows.length === 0) {
        setUltrasoundSummary(parsed.ultrasound ?? null);
        setProcessingState("done");
        setProgress(100);
        setProgressLabel("Ultrasound report detected");
        return;
      }

      // Handle no-data result
      if (!parsed || parsed.rows.length === 0) {
        // Check if ultrasound was detected alongside no clinical data
        if (parsed?.ultrasound) setUltrasoundSummary(parsed.ultrasound);
        setShowNoData(true);
        setProcessingState("done");
        setProgress(100);
        setProgressLabel(
          "Extraction complete — no structured patient data found",
        );
        return;
      }

      // If ultrasound was also detected alongside clinical data, store it
      if (parsed.ultrasound) setUltrasoundSummary(parsed.ultrasound);
      if (parsed.pregnancyMonth)
        setExtractedPregnancyMonth(parsed.pregnancyMonth);

      setStrategyUsed(parsed.strategy);
      setParseWarnings(parsed.warnings);

      // Step 3 — Run predictions
      setProcessingState("predicting");
      const results: RowResult[] = [];

      for (let i = 0; i < parsed.rows.length; i++) {
        setProgressLabel(
          `Running risk assessment for ${parsed.rows[i].patientName} (${i + 1}/${parsed.rows.length})…`,
        );
        setProgress(55 + Math.round(((i + 1) / parsed.rows.length) * 45));

        const row = parsed.rows[i];
        const input: PregnancyInput = {
          patientName: row.patientName,
          patientNotes: undefined,
          lmpDate: undefined,
          pregnancyMonth: row.pregnancyMonth,
          age: BigInt(Math.round(row.age)),
          systolicBP: BigInt(Math.round(row.systolicBP)),
          diastolicBP: BigInt(Math.round(row.diastolicBP)),
          hemoglobin: row.hemoglobin,
          bmi: row.bmi,
          diabetes: row.diabetes,
          parity: BigInt(Math.round(row.parity)),
          prevCSection: row.prevCSection,
          ancVisits: BigInt(Math.round(row.ancVisits)),
        };
        const result = await runPrediction(actor, input);
        results.push({
          row: i + 1,
          parsed: row,
          result,
          parseWarning: parsed.warnings.get(i + 1),
        });
      }

      setRowResults(results);
      setProcessingState("done");
      setProgress(100);
      setProgressLabel(
        `Assessment complete — ${results.length} patient${results.length !== 1 ? "s" : ""} analyzed`,
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(msg);
      setProcessingState("error");
    }
  }, [selectedFile, actor]);

  // ── Derived values ─────────────────────────────────────────────────────────

  const isProcessing = ["extracting", "parsing", "predicting"].includes(
    processingState,
  );
  const highRiskCount = rowResults.filter(
    (r) => r.result.riskCategory === "High Risk",
  ).length;
  const lowRiskCount = rowResults.filter(
    (r) => r.result.riskCategory === "Low Risk",
  ).length;
  const warningCount = parseWarnings.size;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          data-ocid="upload.page"
          className="maternal-gradient rounded-2xl px-8 py-7 space-y-2 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-2xl font-display font-semibold text-foreground">
              Bulk Patient Analysis
            </h1>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-2xl">
            Upload a PDF containing antenatal records for multiple patients. Our
            system will automatically extract each patient's data and assess
            their pregnancy risk — no manual entry needed.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <FileText className="w-3 h-3 text-primary" />
              Supports CSV, TSV, and labeled field formats
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-accent" />
              Patient names auto-extracted
            </span>
            <span className="flex items-center gap-1">
              <Download className="w-3 h-3" />
              Export results as PDF
            </span>
          </div>
        </motion.div>

        {/* Format guide */}
        <FormatGuide />

        {/* Drop zone */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          data-ocid="upload.dropzone"
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={[
            "relative flex flex-col items-center justify-center gap-4",
            "border-2 border-dashed rounded-2xl p-12 cursor-pointer",
            "transition-smooth",
            isDragging
              ? "border-primary bg-primary/8 scale-[1.01]"
              : "border-border bg-muted/20 hover:border-primary/50 hover:bg-primary/5",
          ].join(" ")}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={onFileInputChange}
            data-ocid="upload.input"
          />

          <div className="flex flex-col items-center gap-3 text-center">
            <div
              className={[
                "w-20 h-20 rounded-full flex items-center justify-center transition-smooth",
                isDragging
                  ? "bg-primary/20"
                  : selectedFile
                    ? "bg-primary/10"
                    : "bg-muted",
              ].join(" ")}
            >
              {isProcessing ? (
                <Loader2 className="w-9 h-9 text-primary animate-spin" />
              ) : selectedFile ? (
                <FileText className="w-9 h-9 text-primary" />
              ) : (
                <Upload className="w-9 h-9 text-muted-foreground" />
              )}
            </div>

            {selectedFile ? (
              <>
                <p className="font-semibold text-foreground text-lg">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(1)} KB — Click to change
                  file
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold text-foreground text-lg">
                  Drop your PDF here
                </p>
                <p className="text-sm text-muted-foreground">
                  or click to browse — PDF files only
                </p>
              </>
            )}
          </div>
        </motion.div>

        {/* File format error */}
        <AnimatePresence>
          {errorMessage && processingState !== "error" && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              data-ocid="upload.error_state"
              className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-destructive"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium">{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="ml-auto hover:opacity-70 transition-colors"
                aria-label="Dismiss error"
                data-ocid="upload.close_button"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action row */}
        <div className="flex items-center gap-4 flex-wrap">
          <Button
            onClick={processFile}
            disabled={!selectedFile || isProcessing || !actor}
            data-ocid="upload.primary_button"
            className="min-w-[180px]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analysing…
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Analyse PDF
              </>
            )}
          </Button>

          {rowResults.length > 0 && (
            <Button
              variant="outline"
              onClick={() =>
                exportPdf(
                  rowResults,
                  selectedFile
                    ? `${selectedFile.name.replace(".pdf", "")}_extracted_data_${Date.now()}.pdf`
                    : `extracted_data_${Date.now()}.pdf`,
                )
              }
              data-ocid="upload.download_button"
            >
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          )}

          {selectedFile && !isProcessing && (
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                setRowResults([]);
                setRawText(null);
                setUltrasoundSummary(null);
                setShowNoData(false);
                setExtractedPregnancyMonth(undefined);
                setProcessingState("idle");
                setProgress(0);
                setErrorMessage(null);
                setStrategyUsed(null);
                setParseWarnings(new Map());
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors ml-auto"
              data-ocid="upload.cancel_button"
            >
              Clear
            </button>
          )}
        </div>

        {/* Progress */}
        <AnimatePresence>
          {(isProcessing || processingState === "done") &&
            processingState !== "idle" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
                data-ocid="upload.loading_state"
              >
                <Progress value={progress} className="h-2" />
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-muted-foreground">
                    {progressLabel}
                  </p>
                  {strategyUsed && processingState === "done" && (
                    <Badge variant="outline" className="text-xs font-normal">
                      Parsed via: {strategyUsed}
                    </Badge>
                  )}
                </div>
              </motion.div>
            )}
        </AnimatePresence>

        {/* Processing error */}
        <AnimatePresence>
          {processingState === "error" && errorMessage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              data-ocid="upload.error_state"
              className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-5 py-4 text-destructive"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-sm">Processing failed</p>
                <p className="text-sm opacity-80">{errorMessage}</p>
                <p className="text-xs opacity-60">
                  Check that the PDF is not password-protected and contains
                  readable text (not scanned images).
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Parse warnings banner */}
        <AnimatePresence>
          {warningCount > 0 && rowResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-start gap-3 rounded-xl border border-yellow-400/40 bg-yellow-50/60 dark:bg-yellow-900/20 px-4 py-3"
              data-ocid="upload.warning_state"
            >
              <Info className="w-5 h-5 shrink-0 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800 dark:text-yellow-300 space-y-0.5">
                <p className="font-medium">
                  {warningCount} row{warningCount !== 1 ? "s" : ""} had minor
                  data gaps — defaults were applied
                </p>
                <p className="opacity-75 text-xs">
                  Review the highlighted rows below for accuracy.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ultrasound summary card (when no clinical data but ultrasound found) */}
        <AnimatePresence>
          {ultrasoundSummary && rowResults.length === 0 && (
            <UltrasoundCard
              summary={ultrasoundSummary}
              onGoToPredict={goToPredict}
            />
          )}
        </AnimatePresence>

        {/* No data fallback */}
        <AnimatePresence>
          {showNoData && !ultrasoundSummary && rowResults.length === 0 && (
            <NoDataFallback
              rawText={rawText ?? ""}
              onGoToPredict={goToPredict}
            />
          )}
        </AnimatePresence>

        {/* Results table */}
        <AnimatePresence>
          {rowResults.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              data-ocid="upload.section"
              className="space-y-4"
            >
              {/* Summary bar */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  {rowResults.length} patient
                  {rowResults.length !== 1 ? "s" : ""} analyzed
                </div>
                <Badge className="badge-alert">{highRiskCount} High Risk</Badge>
                <Badge className="badge-success">{lowRiskCount} Low Risk</Badge>
                {warningCount > 0 && (
                  <Badge
                    variant="outline"
                    className="text-yellow-700 border-yellow-400/50 bg-yellow-50/50"
                  >
                    {warningCount} with defaults
                  </Badge>
                )}
                {extractedPregnancyMonth && (
                  <Badge
                    variant="outline"
                    className={`border font-semibold ${
                      extractedPregnancyMonth <= 3
                        ? "border-secondary/40 text-secondary-foreground bg-secondary/10"
                        : extractedPregnancyMonth <= 6
                          ? "border-primary/40 text-primary bg-primary/10"
                          : "border-accent/40 text-accent bg-accent/10"
                    }`}
                    data-ocid="upload.pregnancy_month_badge"
                  >
                    <Baby className="w-3 h-3 mr-1" />
                    Month {extractedPregnancyMonth} —{" "}
                    {extractedPregnancyMonth <= 3
                      ? "1st Trimester"
                      : extractedPregnancyMonth <= 6
                        ? "2nd Trimester"
                        : "3rd Trimester"}
                  </Badge>
                )}
              </div>

              {/* Table */}
              <div
                className="elevation-card overflow-hidden rounded-xl"
                data-ocid="upload.table"
              >
                <ScrollArea className="max-h-[540px]">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-10 text-center sticky left-0 bg-muted/50">
                          #
                        </TableHead>
                        <TableHead className="min-w-[140px]">
                          Patient Name
                        </TableHead>
                        <TableHead className="text-right">Age</TableHead>
                        <TableHead className="text-right">BP</TableHead>
                        <TableHead className="text-right">Hb (g/dL)</TableHead>
                        <TableHead className="text-right">BMI</TableHead>
                        <TableHead className="text-center">Diabetes</TableHead>
                        <TableHead className="text-right">Parity</TableHead>
                        <TableHead className="text-center">Prev CS</TableHead>
                        <TableHead className="text-right">ANC</TableHead>
                        <TableHead className="text-center">Risk</TableHead>
                        <TableHead className="text-right">
                          Probability
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rowResults.map((r, idx) => {
                        const isHigh = r.result.riskCategory === "High Risk";
                        const hasWarning = !!r.parseWarning;
                        return (
                          <TableRow
                            key={r.row}
                            data-ocid={`upload.item.${idx + 1}`}
                            className={[
                              "hover:bg-muted/30 transition-colors",
                              hasWarning
                                ? "bg-yellow-50/30 dark:bg-yellow-900/10"
                                : "",
                            ].join(" ")}
                          >
                            <TableCell className="text-center font-mono text-muted-foreground text-sm">
                              {r.row}
                            </TableCell>
                            <TableCell className="font-medium text-sm min-w-0">
                              <span className="flex items-center gap-1.5">
                                {r.parsed.patientName}
                                {hasWarning && (
                                  <span
                                    title={r.parseWarning}
                                    className="text-yellow-500 shrink-0"
                                  >
                                    <Info className="w-3 h-3" />
                                  </span>
                                )}
                              </span>
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {r.parsed.age}
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {r.parsed.systolicBP}/{r.parsed.diastolicBP}
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {r.parsed.hemoglobin.toFixed(1)}
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {r.parsed.bmi.toFixed(1)}
                            </TableCell>
                            <TableCell className="text-center text-sm">
                              {r.parsed.diabetes ? "Yes" : "No"}
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {r.parsed.parity}
                            </TableCell>
                            <TableCell className="text-center text-sm">
                              {r.parsed.prevCSection ? "Yes" : "No"}
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {r.parsed.ancVisits}
                            </TableCell>
                            <TableCell className="text-center">
                              <span
                                className={
                                  isHigh ? "badge-alert" : "badge-success"
                                }
                              >
                                {r.result.riskCategory}
                              </span>
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm font-semibold">
                              <span
                                className={
                                  isHigh ? "text-destructive" : "text-accent"
                                }
                              >
                                {(r.result.probability * 100).toFixed(1)}%
                              </span>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>

              {/* Raw text panel always shown after successful parse (for debugging) */}
              {rawText !== null && <RawTextPanel text={rawText} />}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

/**
 * ReportPage.tsx — Pregnancy Risk Assessment Report
 *
 * Displays a formatted maternal health report for the most recent prediction.
 * Includes trimester header, month-by-month checklist, personalized advice,
 * and a dedicated "Pregnancy Suggestions" section (on-screen + PDF).
 * Supports PDF download via jsPDF and browser print.
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "@tanstack/react-router";
import jsPDF from "jspdf";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Baby,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Heart,
  Info,
  Lightbulb,
  Printer,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import type { PredictionResult, PregnancyInput } from "../types";
import { getHighRiskFactors } from "./PredictPage";

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "pregnancy_ai_last_prediction";
const APP_NAME = "PregnancyRisk AI — Maternal Health Platform";

// ─── Types ────────────────────────────────────────────────────────────────────

interface StoredPrediction {
  input: PregnancyInput;
  result: PredictionResult;
  timestamp: number;
}

// ─── Month helpers ────────────────────────────────────────────────────────────

/**
 * Resolve the best available pregnancy month from a stored prediction.
 * Hierarchy: explicit input.pregnancyMonth > LMP-calculated weeks > null
 */
function resolvePregnancyMonth(prediction: StoredPrediction): number | null {
  // 1. Explicit month from form / PDF extraction
  if (prediction.input.pregnancyMonth) {
    const m = prediction.input.pregnancyMonth;
    if (m >= 1 && m <= 9) return m;
  }
  // 2. Derive from gestational weeks (LMP-calculated)
  const weeks = Number(prediction.result.gestationalAgeWeeks ?? 0);
  if (weeks > 0) {
    return Math.min(9, Math.max(1, Math.round(weeks / 4.33)));
  }
  return null;
}

function trimesterFromMonth(month: number): string {
  if (month <= 3) return "1st Trimester";
  if (month <= 6) return "2nd Trimester";
  return "3rd Trimester";
}

// ─── Clinical fields ──────────────────────────────────────────────────────────

const CLINICAL_FIELDS: Array<{
  key: keyof PregnancyInput;
  label: string;
  unit: string;
  format: (v: PregnancyInput[keyof PregnancyInput]) => string;
}> = [
  {
    key: "age",
    label: "Maternal Age",
    unit: "years",
    format: (v) => String(v),
  },
  {
    key: "systolicBP",
    label: "Systolic Blood Pressure",
    unit: "mmHg",
    format: (v) => String(v),
  },
  {
    key: "diastolicBP",
    label: "Diastolic Blood Pressure",
    unit: "mmHg",
    format: (v) => String(v),
  },
  {
    key: "hemoglobin",
    label: "Haemoglobin Level",
    unit: "g/dL",
    format: (v) => Number(v).toFixed(1),
  },
  {
    key: "bmi",
    label: "Body Mass Index (BMI)",
    unit: "kg/m²",
    format: (v) => Number(v).toFixed(1),
  },
  {
    key: "diabetes",
    label: "Gestational Diabetes",
    unit: "",
    format: (v) => (v ? "Yes" : "No"),
  },
  {
    key: "parity",
    label: "Parity (Previous Births)",
    unit: "",
    format: (v) => String(v),
  },
  {
    key: "prevCSection",
    label: "Previous C-Section",
    unit: "",
    format: (v) => (v ? "Yes" : "No"),
  },
  {
    key: "ancVisits",
    label: "ANC Visits Completed",
    unit: "",
    format: (v) => String(v),
  },
];

// ─── Trimester-specific guidance data ────────────────────────────────────────

interface MonthChecklist {
  months: string;
  trimester: string;
  screening: string[];
  diet: string;
  activity: string;
  warningSigns: string[];
}

const MONTH_CHECKLISTS: MonthChecklist[] = [
  {
    months: "Months 1–3",
    trimester: "1st Trimester",
    screening: [
      "Confirm pregnancy — blood hCG test",
      "Complete blood count (CBC) & blood group",
      "Urine routine & culture",
      "First-trimester ultrasound (NT scan, 11–13 weeks)",
      "TORCH screen, thyroid function (TSH)",
    ],
    diet: "Folic acid 5 mg/day, iron-rich foods (spinach, lentils), small frequent meals to manage nausea. Avoid raw meat, unpasteurised dairy, alcohol.",
    activity:
      "Light walking 20–30 min daily; avoid heavy lifting and contact sports.",
    warningSigns: [
      "Heavy vaginal bleeding",
      "Severe abdominal cramping",
      "High fever > 38°C",
      "Fainting or severe dizziness",
    ],
  },
  {
    months: "Months 4–6",
    trimester: "2nd Trimester",
    screening: [
      "Anomaly scan (Level II ultrasound, 18–20 weeks)",
      "Glucose Challenge Test (GCT) at 24–28 weeks",
      "Double / Triple marker test (if not done)",
      "Haemoglobin and iron levels check",
      "Blood pressure monitoring every 2–4 weeks",
    ],
    diet: "Increase calcium (dairy, ragi), omega-3 (fish, walnuts), vitamin D. Target 300 extra kcal/day. Stay well hydrated.",
    activity:
      "Prenatal yoga, swimming, or walking 30 min most days. Avoid lying flat on back after 20 weeks.",
    warningSigns: [
      "Decreased or absent fetal movements after 22 weeks",
      "Sudden swelling of face/hands",
      "Persistent headache or visual changes",
      "Burning urination — possible UTI",
    ],
  },
  {
    months: "Months 7–9",
    trimester: "3rd Trimester",
    screening: [
      "Growth scan & Doppler at 32–34 weeks",
      "Group B Streptococcus (GBS) swab at 35–37 weeks",
      "Non-stress test (NST) if high-risk",
      "Haemoglobin check — correct anaemia before delivery",
      "Birth-plan discussion with obstetrician",
    ],
    diet: "Iron & calcium supplementation, small meals to ease heartburn. Fibre-rich foods to prevent constipation. Limit sodium to reduce oedema.",
    activity:
      "Gentle stretching, pelvic floor exercises, short walks. Rest between activities; monitor for Braxton-Hicks.",
    warningSigns: [
      "Regular painful contractions before 37 weeks",
      "Watery vaginal discharge (possible rupture of membranes)",
      "No fetal movement for > 12 hours",
      "Sudden severe swelling, headache, or visual disturbance (pre-eclampsia signs)",
    ],
  },
];

function getTrimesterChecklist(
  trimester: string,
  weeks: number,
): MonthChecklist {
  if (trimester === "1st Trimester" || weeks <= 13) return MONTH_CHECKLISTS[0];
  if (trimester === "2nd Trimester" || weeks <= 26) return MONTH_CHECKLISTS[1];
  return MONTH_CHECKLISTS[2];
}

// ─── Quick suggestions per trimester + risk ───────────────────────────────────

interface QuickSuggestion {
  text: string;
  isWarning?: boolean;
}

function getQuickSuggestions(
  trimester: string,
  isHighRisk: boolean,
): QuickSuggestion[] {
  const tips: QuickSuggestion[] = [];

  if (trimester === "1st Trimester") {
    tips.push({
      text: "Start prenatal vitamins with folic acid and iron daily — this protects your baby's developing brain and spine.",
    });
    tips.push({
      text: "Avoid alcohol, smoking, and raw or undercooked foods throughout your pregnancy.",
    });
    tips.push({
      text: "Schedule your first ultrasound scan and confirm your due date with your doctor.",
    });
    tips.push({
      text: "Stay well-hydrated — drink at least 8–10 glasses of water every day.",
    });
    tips.push({
      text: "Rest well and listen to your body — fatigue is normal in early pregnancy.",
    });
  } else if (trimester === "2nd Trimester") {
    tips.push({
      text: "Continue iron and calcium supplements — your baby's bones and blood supply are developing fast.",
    });
    tips.push({
      text: "Monitor fetal movements daily — 10 kicks in 2 hours is a healthy sign from week 22 onwards.",
    });
    tips.push({
      text: "Attend your anomaly scan (18–20 weeks) — this checks all organs and confirms healthy development.",
    });
    tips.push({
      text: "Gentle exercise like walking, swimming, or prenatal yoga is safe and beneficial right now.",
    });
    tips.push({
      text: "Begin discussing your birth plan and preferred delivery options with your obstetrician.",
    });
  } else {
    tips.push({
      text: "Prepare your hospital bag with essentials — have it ready by week 36.",
    });
    tips.push({
      text: "Monitor baby's kicks daily — any significant decrease should be reported immediately.",
    });
    tips.push({
      text: "Watch for warning signs: sudden swelling, severe headache, blurred vision, or regular contractions before 37 weeks.",
    });
    tips.push({
      text: "Attend weekly check-ups and all scheduled growth scans — monitoring is essential near term.",
    });
    tips.push({
      text: "Arrange your support network for labour and the postpartum period.",
    });
  }

  if (isHighRisk) {
    tips.push({
      text: "HIGH RISK: Seek immediate specialist review — referral to a tertiary care centre is strongly advised.",
      isWarning: true,
    });
  }

  return tips;
}

// ─── Personalized advice per trimester + risk ─────────────────────────────────

function getPersonalizedAdvice(
  trimester: string,
  isHighRisk: boolean,
  weeks: number,
): string[] {
  const base: string[] = [];

  // Trimester-specific
  if (trimester === "1st Trimester" || weeks <= 13) {
    base.push(
      "Schedule your first antenatal visit within this week if not done yet.",
    );
    base.push(
      "Take prescribed folic acid and iron supplements consistently every day.",
    );
    base.push(
      "Avoid all over-the-counter medications without your doctor's guidance.",
    );
  } else if (trimester === "2nd Trimester" || weeks <= 26) {
    base.push(
      "Attend your anomaly scan appointment at 18–20 weeks without delay.",
    );
    base.push(
      "Begin monitoring fetal movements — record a kick count daily from week 22.",
    );
    base.push(
      "Prepare a birth plan and discuss delivery options with your obstetrician.",
    );
  } else {
    base.push("Pack a hospital bag with essentials by week 36.");
    base.push("Attend all NST appointments and growth scans as scheduled.");
    base.push(
      "Know the warning signs of labour and emergency contact numbers.",
    );
  }

  // Risk-specific
  if (isHighRisk) {
    base.push(
      "⚠️ HIGH RISK: Immediate referral to a specialist or tertiary care hospital is strongly recommended.",
    );
    base.push(
      "Increase monitoring frequency — visit clinic at least once a week or as directed.",
    );
    base.push("Ensure complete bed rest if advised; limit physical exertion.");
    base.push(
      "Prepare for possible hospitalisation — arrange support at home.",
    );
  } else {
    base.push(
      "Continue current healthy habits — your indicators are reassuring.",
    );
    base.push(
      "Maintain routine antenatal check-ups every 4 weeks until week 28, then every 2 weeks.",
    );
    base.push(
      "Stress management: prenatal meditation, gentle yoga, and adequate 7–9 hours of sleep.",
    );
  }

  return base;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function RiskBadge({ category }: { category: string }) {
  const isHigh = category === "High Risk";
  return (
    <div
      data-ocid="report.risk_badge"
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-base font-semibold
        ${
          isHigh
            ? "bg-destructive/15 text-destructive border border-destructive/30"
            : "bg-accent/15 text-accent border border-accent/30"
        }`}
    >
      {isHigh ? (
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
      )}
      {category}
    </div>
  );
}

function DataRow({
  label,
  value,
  unit,
}: { label: string; value: string; unit: string }) {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-2 pr-4 text-sm text-muted-foreground font-medium w-1/2">
        {label}
      </td>
      <td className="py-2 text-sm text-foreground font-semibold">
        {value}
        {unit && (
          <span className="ml-1 text-muted-foreground font-normal text-xs">
            {unit}
          </span>
        )}
      </td>
    </tr>
  );
}

// ─── Trimester header block ────────────────────────────────────────────────────

function TrimesterHeader({
  result,
  pregnancyMonth,
}: {
  result: PredictionResult;
  pregnancyMonth: number | null;
}) {
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  const lmpTrimester = result.trimester ?? "";

  // Best available trimester — explicit month is more specific
  const displayTrimester = pregnancyMonth
    ? trimesterFromMonth(pregnancyMonth)
    : lmpTrimester;

  if (!displayTrimester && !weeks && !pregnancyMonth) return null;

  const monthLabel = pregnancyMonth
    ? `Month ${pregnancyMonth}`
    : weeks > 0
      ? `approximately month ${Math.round(weeks / 4.33)}`
      : null;

  return (
    <Card
      data-ocid="report.trimester_header_card"
      className="border-primary/30 overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.97 0.04 15 / 0.5), oklch(0.96 0.03 40 / 0.4))",
      }}
    >
      <CardContent className="pt-5 pb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
            <Baby className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-0.5">
              Current Stage of Pregnancy
            </p>
            <h2 className="text-lg font-display font-bold text-primary">
              {displayTrimester}
              {pregnancyMonth
                ? ` — Month ${pregnancyMonth} of Pregnancy`
                : weeks > 0
                  ? ` — Week ${weeks} of Pregnancy`
                  : ""}
            </h2>
            {monthLabel && (
              <p className="text-xs text-muted-foreground mt-0.5">
                You are in {monthLabel} of your pregnancy journey
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Month checklist section ──────────────────────────────────────────────────

function MonthChecklistSection({
  result,
  pregnancyMonth,
}: {
  result: PredictionResult;
  pregnancyMonth: number | null;
}) {
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  const trimester = pregnancyMonth
    ? trimesterFromMonth(pregnancyMonth)
    : (result.trimester ?? "");

  return (
    <Card data-ocid="report.month_checklist_card" className="elevation-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-primary" />
          This Month in Your Pregnancy
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {pregnancyMonth
            ? `Month ${pregnancyMonth} — ${trimester} care checklist`
            : "Trimester-specific care checklist"}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {MONTH_CHECKLISTS.map((mc) => {
          const isActive =
            mc.trimester === trimester ||
            (pregnancyMonth
              ? (mc.months === "Months 1–3" && pregnancyMonth <= 3) ||
                (mc.months === "Months 4–6" &&
                  pregnancyMonth >= 4 &&
                  pregnancyMonth <= 6) ||
                (mc.months === "Months 7–9" && pregnancyMonth >= 7)
              : (mc.months === "Months 1–3" && weeks <= 13) ||
                (mc.months === "Months 4–6" && weeks > 13 && weeks <= 26) ||
                (mc.months === "Months 7–9" && weeks > 26));
          return (
            <div
              key={mc.months}
              className={`rounded-xl p-4 border transition-all ${
                isActive
                  ? "border-primary/40 bg-primary/5 shadow-sm"
                  : "border-border/50 bg-muted/20 opacity-70"
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <Badge
                  variant="outline"
                  className={
                    isActive
                      ? "border-primary/40 text-primary bg-primary/10 font-semibold"
                      : "border-border text-muted-foreground"
                  }
                >
                  {mc.months}
                </Badge>
                <span className="text-xs text-muted-foreground font-medium">
                  {mc.trimester}
                </span>
                {isActive && (
                  <span className="ml-auto text-xs font-semibold text-primary bg-primary/10 border border-primary/20 rounded-full px-2 py-0.5">
                    Current
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {/* Screening */}
                <div>
                  <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                    🔬 Key Screenings
                  </p>
                  <ul className="space-y-1">
                    {mc.screening.map((s) => (
                      <li
                        key={s}
                        className="flex items-start gap-1.5 text-xs text-muted-foreground"
                      >
                        <CheckCircle2 className="w-3 h-3 text-accent shrink-0 mt-0.5" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  {/* Diet */}
                  <div>
                    <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                      🥗 Dietary Focus
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {mc.diet}
                    </p>
                  </div>

                  {/* Activity */}
                  <div>
                    <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                      🏃 Activity Guidance
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {mc.activity}
                    </p>
                  </div>

                  {/* Warning signs */}
                  <div>
                    <p className="text-xs font-semibold text-destructive uppercase tracking-wider mb-1">
                      ⚠️ Warning Signs
                    </p>
                    <ul className="space-y-0.5">
                      {mc.warningSigns.map((w) => (
                        <li
                          key={w}
                          className="text-xs text-destructive/80 flex items-start gap-1.5"
                        >
                          <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                          {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

// ─── Personalized advice section ──────────────────────────────────────────────

function PersonalizedAdviceSection({
  result,
  pregnancyMonth,
  notes,
}: {
  result: PredictionResult;
  pregnancyMonth: number | null;
  notes?: string;
}) {
  const isHighRisk = result.riskCategory === "High Risk";
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  const trimester = pregnancyMonth
    ? trimesterFromMonth(pregnancyMonth)
    : (result.trimester ?? "");
  const advicePoints = getPersonalizedAdvice(trimester, isHighRisk, weeks);

  return (
    <Card
      data-ocid="report.personalized_advice_card"
      className={`elevation-card border-l-4 ${isHighRisk ? "border-l-destructive" : "border-l-accent"}`}
    >
      <CardHeader>
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Lightbulb
            className={`w-4 h-4 ${isHighRisk ? "text-destructive" : "text-accent"}`}
          />
          Personalised Advice
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Recommendations based on trimester, risk level, and clinical notes
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Advice points */}
        <ul className="space-y-2.5">
          {advicePoints.map((point) => (
            <li
              key={point}
              className={`flex items-start gap-2.5 rounded-lg px-3 py-2 text-sm ${
                point.startsWith("⚠️")
                  ? "bg-destructive/8 border border-destructive/20 text-destructive"
                  : "bg-muted/30 text-foreground"
              }`}
            >
              <span className="shrink-0 mt-0.5">
                {point.startsWith("⚠️") ? (
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                )}
              </span>
              <span className="leading-relaxed">{point.replace("⚠️ ", "")}</span>
            </li>
          ))}
        </ul>

        {/* Patient notes from prediction */}
        {notes && (
          <>
            <Separator />
            <div
              className="bg-secondary/10 border border-secondary/30 rounded-xl px-4 py-3"
              data-ocid="report.patient_notes_section"
            >
              <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1.5">
                📝 Clinical Notes (from assessment)
              </p>
              <p className="text-sm text-muted-foreground italic leading-relaxed">
                {notes}
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Pregnancy Suggestions card (on-screen only) ──────────────────────────────

function PregnancySuggestionsSection({
  result,
  pregnancyMonth,
}: {
  result: PredictionResult;
  pregnancyMonth: number | null;
}) {
  const isHighRisk = result.riskCategory === "High Risk";
  const weeks = Number(result.gestationalAgeWeeks ?? 0);

  // If no month info at all, show a gentle prompt
  if (!pregnancyMonth && !weeks && !result.trimester) {
    return (
      <Card
        data-ocid="report.suggestions_card"
        className="elevation-card border-primary/20"
      >
        <CardContent className="pt-5 pb-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">
            Provide the pregnancy month for personalised suggestions tailored to
            your stage of pregnancy.
          </p>
        </CardContent>
      </Card>
    );
  }

  const trimester = pregnancyMonth
    ? trimesterFromMonth(pregnancyMonth)
    : (result.trimester ??
      (weeks <= 13
        ? "1st Trimester"
        : weeks <= 26
          ? "2nd Trimester"
          : "3rd Trimester"));

  const suggestions = getQuickSuggestions(trimester, isHighRisk);

  const trimesterColors: Record<string, string> = {
    "1st Trimester": "bg-accent/10 border-accent/30",
    "2nd Trimester": "bg-secondary/10 border-secondary/30",
    "3rd Trimester": "bg-primary/10 border-primary/30",
  };

  const headerColors: Record<string, string> = {
    "1st Trimester": "text-accent",
    "2nd Trimester": "text-secondary",
    "3rd Trimester": "text-primary",
  };

  const cardBorder =
    trimesterColors[trimester] ?? "bg-primary/10 border-primary/30";
  const headerColor = headerColors[trimester] ?? "text-primary";

  return (
    <Card
      data-ocid="report.suggestions_card"
      className={`elevation-card border ${cardBorder}`}
    >
      <CardHeader>
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Sparkles className={`w-4 h-4 ${headerColor}`} />
          Pregnancy Suggestions
          <Badge
            variant="outline"
            className={`ml-auto text-xs ${cardBorder} ${headerColor} font-semibold`}
          >
            {trimester}
            {pregnancyMonth ? ` · Month ${pregnancyMonth}` : ""}
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Friendly, practical tips tailored to where you are in your pregnancy
          journey right now
        </p>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {suggestions.map((s) => (
            <li
              key={s.text}
              data-ocid={`report.suggestion.item.${suggestions.indexOf(s) + 1}`}
              className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm leading-relaxed ${
                s.isWarning
                  ? "bg-destructive/8 border border-destructive/20 text-destructive font-medium"
                  : "bg-card border border-border text-foreground"
              }`}
            >
              <span className="shrink-0 mt-0.5">
                {s.isWarning ? (
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                ) : (
                  <Heart className="w-4 h-4 text-primary" />
                )}
              </span>
              <span>{s.text}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// ─── Action Plan section (per-factor high-risk advice) ───────────────────────

function ActionPlanSection({ input }: { input: PregnancyInput }) {
  const factors = getHighRiskFactors(input);
  const isHighRisk = factors.length > 0;

  if (!isHighRisk) {
    // Low-risk — general wellness action plan
    return (
      <Card
        data-ocid="report.action_plan_card"
        className="elevation-card border-accent/40 overflow-hidden"
      >
        <div className="h-1.5 w-full bg-accent" />
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2 text-accent">
            <CheckCircle2 className="w-4 h-4" />
            Your Action Plan — All Clear
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            No high-risk clinical factors detected. Maintain these healthy
            habits throughout your pregnancy.
          </p>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[
              "Take folic acid 5 mg, iron, and calcium supplements every day without a break.",
              "Complete a minimum of 8 antenatal visits — schedule any overdue appointments this week.",
              "Eat a balanced diet with iron-rich greens, dairy for calcium, and lean protein.",
              "Walk for 30 minutes or do prenatal yoga most days of the week.",
              "Track fetal movements daily from week 22 — report any sudden decrease immediately.",
              "Avoid alcohol, raw seafood, unpasteurised dairy, and all non-prescribed medications.",
            ].map((tip, idx) => (
              <li
                key={tip}
                className="flex items-start gap-2.5 bg-accent/5 border border-accent/20 rounded-lg px-3 py-2.5 text-sm text-foreground"
                data-ocid={`report.action_plan.tip.${idx + 1}`}
              >
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      data-ocid="report.action_plan_card"
      className="elevation-card border-orange-400/50 overflow-hidden"
    >
      <div className="h-1.5 w-full bg-orange-400" />
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-orange-600" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-orange-700">
              Your Action Plan — {factors.length} High-Risk Factor
              {factors.length > 1 ? "s" : ""}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Specific steps to reduce risk for each flagged clinical factor
            </p>
          </div>
          <Badge
            variant="outline"
            className="ml-auto border-orange-300 text-orange-700 bg-orange-50 font-semibold shrink-0"
          >
            {factors.length} factor{factors.length > 1 ? "s" : ""}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {factors.map((factor, idx) => (
          <div
            key={factor.id}
            className="rounded-xl border border-orange-200 bg-orange-50/60 overflow-hidden"
            data-ocid={`report.action_plan.factor.${idx + 1}`}
          >
            {/* Factor heading row */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-orange-200/60 bg-orange-100/40">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
                <span className="text-sm font-semibold text-orange-800 truncate">
                  {factor.label}
                </span>
              </div>
              <Badge
                variant="outline"
                className="text-xs border-orange-300 text-orange-700 bg-orange-50 shrink-0 font-mono"
              >
                {factor.value}
              </Badge>
            </div>

            <div className="px-4 py-3 space-y-3">
              {/* Why it matters */}
              <p className="text-xs text-muted-foreground leading-relaxed italic border-l-2 border-orange-300 pl-3">
                {factor.why}
              </p>

              {/* Action tips */}
              <ul className="space-y-1.5">
                {factor.tips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2 text-sm text-foreground"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 mt-1.5" />
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}

        <p className="text-xs text-muted-foreground text-center pt-1 border-t border-border">
          This action plan is AI-generated and does not replace clinical
          judgment. Always follow your obstetrician's advice.
        </p>
      </CardContent>
    </Card>
  );
}

// ─── PDF Generation ───────────────────────────────────────────────────────────

function downloadPDF(
  prediction: StoredPrediction,
  reportDate: string,
  pregnancyMonthParam: number | null,
): void {
  const { input, result } = prediction;
  const isHigh = result.riskCategory === "High Risk";
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  // Use explicit month if available, else derive from weeks
  const displayMonth =
    pregnancyMonthParam ?? (weeks > 0 ? Math.round(weeks / 4.33) : null);
  const trimester = pregnancyMonthParam
    ? trimesterFromMonth(pregnancyMonthParam)
    : (result.trimester ?? "");

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentW = pageW - margin * 2;
  let y = margin;

  // ── Header banner ─────────────────────────────────────────────────────────
  doc.setFillColor(210, 100, 120);
  doc.rect(0, 0, pageW, 38, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("PregnancyRisk AI", margin, 14);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Maternal Health Risk Assessment Report", margin, 22);
  doc.text(`Generated: ${reportDate}`, margin, 29);
  doc.text("Powered by AI — Maternal Health Platform", margin, 35);
  y = 48;

  // ── Trimester block ────────────────────────────────────────────────────────
  if (trimester || weeks > 0 || displayMonth) {
    doc.setFillColor(255, 240, 248);
    doc.setDrawColor(210, 100, 120);
    doc.roundedRect(margin, y, contentW, 16, 3, 3, "FD");
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(180, 60, 90);
    const trimesterLabel =
      trimester || (displayMonth ? trimesterFromMonth(displayMonth) : "");
    doc.text(
      `${trimesterLabel}${pregnancyMonthParam ? ` — Month ${pregnancyMonthParam} of Pregnancy` : weeks > 0 ? ` — Week ${weeks} of Pregnancy` : ""}`,
      margin + 5,
      y + 7,
    );
    if (displayMonth) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 80, 100);
      doc.text(
        pregnancyMonthParam
          ? `You are in Month ${pregnancyMonthParam} of your pregnancy journey`
          : `Approximately month ${displayMonth} of pregnancy`,
        margin + 5,
        y + 13,
      );
    }
    y += 22;
  }

  // ── Patient Info ───────────────────────────────────────────────────────────
  if (input.patientName) {
    doc.setFillColor(255, 245, 248);
    doc.setDrawColor(210, 100, 120);
    doc.roundedRect(margin, y, contentW, 16, 3, 3, "FD");
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(180, 60, 90);
    doc.text(`Patient: ${input.patientName}`, margin + 5, y + 6);
    if (input.lmpDate) {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(120, 80, 100);
      doc.text(`LMP: ${input.lmpDate}`, margin + 5, y + 12);
    }
    y += 22;
  }

  // ── Risk Result ────────────────────────────────────────────────────────────
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(40, 40, 40);
  doc.text("RISK CLASSIFICATION RESULT", margin, y);
  y += 7;

  if (isHigh) {
    doc.setFillColor(255, 235, 235);
    doc.setDrawColor(220, 50, 50);
  } else {
    doc.setFillColor(230, 255, 240);
    doc.setDrawColor(34, 160, 80);
  }
  doc.roundedRect(margin, y, contentW, 22, 3, 3, "FD");
  doc.setTextColor(isHigh ? 180 : 20, isHigh ? 30 : 130, isHigh ? 30 : 60);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(result.riskCategory.toUpperCase(), margin + 6, y + 10);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Confidence: ${(result.probability * 100).toFixed(1)}%`,
    margin + 6,
    y + 17,
  );
  y += 30;

  // ── Clinical Parameters ────────────────────────────────────────────────────
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(40, 40, 40);
  doc.text("CLINICAL PARAMETERS", margin, y);
  y += 6;

  doc.setFillColor(255, 240, 245);
  doc.rect(margin, y, contentW, 8, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(180, 60, 90);
  doc.text("Parameter", margin + 3, y + 5.5);
  doc.text("Value", margin + contentW * 0.55, y + 5.5);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  CLINICAL_FIELDS.forEach((field, idx) => {
    const rawValue = input[field.key];
    const formatted = field.format(rawValue);
    const displayValue = field.unit ? `${formatted} ${field.unit}` : formatted;
    if (idx % 2 === 0) {
      doc.setFillColor(255, 250, 252);
      doc.rect(margin, y, contentW, 7, "F");
    }
    doc.setTextColor(60, 60, 60);
    doc.text(field.label, margin + 3, y + 5);
    doc.setFont("helvetica", "bold");
    doc.text(displayValue, margin + contentW * 0.55, y + 5);
    doc.setFont("helvetica", "normal");
    y += 7;
  });
  y += 6;

  // ── Clinical Notes ────────────────────────────────────────────────────────
  if (input.patientNotes) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 40, 40);
    doc.text("CLINICAL NOTES", margin, y);
    y += 5;
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(80, 80, 80);
    const noteLines = doc.splitTextToSize(input.patientNotes, contentW);
    doc.text(noteLines, margin, y);
    y += noteLines.length * 5 + 6;
  }

  // ── Interpretation ─────────────────────────────────────────────────────────
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(40, 40, 40);
  doc.text("CLINICAL INTERPRETATION", margin, y);
  y += 5;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  const interpretLines = doc.splitTextToSize(result.interpretation, contentW);
  doc.text(interpretLines, margin, y);
  y += interpretLines.length * 5 + 8;

  // ── Month checklist (active trimester) ────────────────────────────────────
  // Use explicit month to pick checklist if available, else fall back to LMP weeks
  const checklistTrimester = pregnancyMonthParam
    ? trimesterFromMonth(pregnancyMonthParam)
    : trimester;
  const checklist = getTrimesterChecklist(checklistTrimester, weeks);
  const monthDisplayStr = pregnancyMonthParam
    ? `Month ${pregnancyMonthParam} — ${checklistTrimester}`
    : `${checklist.months} — ${checklist.trimester}`;
  doc.addPage();
  y = margin;
  doc.setFillColor(210, 100, 120);
  doc.rect(0, 0, pageW, 14, "F");
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("THIS MONTH IN YOUR PREGNANCY", margin, 10);
  y = 24;

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(180, 60, 90);
  doc.text(monthDisplayStr, margin, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(40, 40, 40);
  doc.text("Key Screenings:", margin, y);
  y += 5;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  for (const s of checklist.screening) {
    const lines = doc.splitTextToSize(`• ${s}`, contentW - 5);
    doc.text(lines, margin + 3, y);
    y += lines.length * 5;
  }
  y += 4;

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(40, 40, 40);
  doc.text("Dietary Focus:", margin, y);
  y += 5;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  const dietLines = doc.splitTextToSize(checklist.diet, contentW);
  doc.text(dietLines, margin, y);
  y += dietLines.length * 5 + 4;

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(40, 40, 40);
  doc.text("Activity Guidance:", margin, y);
  y += 5;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const actLines = doc.splitTextToSize(checklist.activity, contentW);
  doc.text(actLines, margin, y);
  y += actLines.length * 5 + 4;

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(200, 50, 50);
  doc.text("Warning Signs to Watch For:", margin, y);
  y += 5;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(180, 40, 40);
  for (const w of checklist.warningSigns) {
    doc.text(`⚠ ${w}`, margin + 3, y);
    y += 6;
  }
  y += 6;

  // ── Personalized advice ───────────────────────────────────────────────────
  const advicePoints = getPersonalizedAdvice(checklistTrimester, isHigh, weeks);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(180, 60, 90);
  doc.text("PERSONALISED ADVICE", margin, y);
  y += 8;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  for (const point of advicePoints) {
    const clean = point.replace("⚠️ ", "");
    const lines = doc.splitTextToSize(`• ${clean}`, contentW - 5);
    if (point.startsWith("⚠️")) {
      doc.setTextColor(180, 40, 40);
    } else {
      doc.setTextColor(60, 60, 60);
    }
    doc.text(lines, margin + 3, y);
    y += lines.length * 5 + 1;
  }
  y += 8;

  // ── Quick Suggestions box ─────────────────────────────────────────────────
  // Only render if we have trimester info
  if (checklistTrimester) {
    const suggestions = getQuickSuggestions(checklistTrimester, isHigh);
    const suggestionLabel = `QUICK SUGGESTIONS — ${checklistTrimester.toUpperCase()}${pregnancyMonthParam ? ` (MONTH ${pregnancyMonthParam})` : ""}`;

    // Estimate box height: header + spacing + each suggestion line
    const allSuggestionLines: string[][] = suggestions.map((s) =>
      doc.splitTextToSize(`• ${s.text}`, contentW - 16),
    );
    const totalSuggestionLines = allSuggestionLines.reduce(
      (acc, l) => acc + l.length,
      0,
    );
    const boxH = 14 + totalSuggestionLines * 5 + suggestions.length * 2 + 8;

    // Add new page if not enough space
    if (y + boxH > doc.internal.pageSize.getHeight() - 30) {
      doc.addPage();
      y = margin;
    }

    doc.setFillColor(255, 245, 250);
    doc.setDrawColor(210, 100, 120);
    doc.roundedRect(margin, y, contentW, boxH, 3, 3, "FD");

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(180, 60, 90);
    doc.text(suggestionLabel, margin + 5, y + 8);
    y += 14;

    for (let i = 0; i < suggestions.length; i++) {
      const s = suggestions[i];
      const lines = allSuggestionLines[i];
      if (s.isWarning) {
        doc.setTextColor(180, 40, 40);
        doc.setFont("helvetica", "bold");
      } else {
        doc.setTextColor(60, 40, 50);
        doc.setFont("helvetica", "normal");
      }
      doc.setFontSize(9);
      doc.text(lines, margin + 8, y);
      y += lines.length * 5 + 2;
    }
    y += 8;
  }

  // ── Your Action Plan (per-factor high-risk recommendations) ──────────────
  const actionFactors = getHighRiskFactors(input);
  const pageH = doc.internal.pageSize.getHeight();

  if (actionFactors.length === 0) {
    // Low risk — one condensed wellness box
    const wellnessTips = [
      "Take folic acid, iron, and calcium supplements every day without a break.",
      "Complete a minimum of 8 antenatal visits — schedule any overdue appointments now.",
      "Eat a balanced diet with iron-rich greens, dairy, and lean protein daily.",
      "Walk 30 minutes or do prenatal yoga most days.",
      "Track fetal movements daily from week 22 onwards.",
      "Avoid alcohol, raw seafood, and all non-prescribed medications.",
    ];
    const wellnessLines: string[][] = wellnessTips.map((t) =>
      doc.splitTextToSize(`• ${t}`, contentW - 16),
    );
    const totalWLines = wellnessLines.reduce((a, l) => a + l.length, 0);
    const wBoxH = 16 + totalWLines * 5 + wellnessTips.length * 2 + 8;

    if (y + wBoxH > pageH - 30) {
      doc.addPage();
      y = margin;
    }

    doc.setFillColor(230, 255, 240);
    doc.setDrawColor(34, 160, 80);
    doc.roundedRect(margin, y, contentW, wBoxH, 3, 3, "FD");
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(20, 130, 60);
    doc.text("YOUR ACTION PLAN — ALL CLEAR", margin + 5, y + 10);
    y += 16;
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(30, 80, 50);
    for (const wl of wellnessLines) {
      doc.text(wl, margin + 8, y);
      y += wl.length * 5 + 2;
    }
    y += 8;
  } else {
    // High risk — one page section header then per-factor blocks
    if (y + 20 > pageH - 30) {
      doc.addPage();
      y = margin;
    }

    doc.setFillColor(255, 230, 200);
    doc.setDrawColor(200, 100, 30);
    doc.roundedRect(margin, y, contentW, 14, 3, 3, "FD");
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(160, 70, 10);
    doc.text(
      `YOUR ACTION PLAN — ${actionFactors.length} HIGH-RISK FACTOR${actionFactors.length > 1 ? "S" : ""}`,
      margin + 5,
      y + 10,
    );
    y += 20;

    for (const factor of actionFactors) {
      // Estimate block height: heading(10) + why(lines*5) + tips(lines*5 each) + padding
      const whyLines = doc.splitTextToSize(factor.why, contentW - 12);
      const tipLinesArr: string[][] = factor.tips.map((t) =>
        doc.splitTextToSize(`  • ${t}`, contentW - 16),
      );
      const totalTipLines = tipLinesArr.reduce((a, l) => a + l.length, 0);
      const blockH =
        12 +
        whyLines.length * 5 +
        4 +
        totalTipLines * 5 +
        factor.tips.length * 2 +
        8;

      if (y + blockH > pageH - 25) {
        doc.addPage();
        y = margin;
      }

      // Factor heading
      doc.setFillColor(255, 240, 220);
      doc.setDrawColor(210, 130, 60);
      doc.roundedRect(margin, y, contentW, blockH, 2, 2, "FD");

      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(160, 70, 10);
      doc.text(`⚠ ${factor.label}`, margin + 4, y + 8);
      doc.setFontSize(8);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(100, 60, 20);
      doc.text(`Value: ${factor.value}`, margin + contentW - 40, y + 8);
      y += 12;

      // Why it matters
      doc.setFontSize(8.5);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(100, 60, 20);
      doc.text(whyLines, margin + 6, y);
      y += whyLines.length * 5 + 4;

      // Tips
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 50, 20);
      for (let ti = 0; ti < factor.tips.length; ti++) {
        const tl = tipLinesArr[ti];
        doc.text(tl, margin + 6, y);
        y += tl.length * 5 + 2;
      }
      y += 8;
    }
  }

  // ── Medical guidance disclaimer ───────────────────────────────────────────
  const guideText =
    "IMPORTANT: This AI-generated report is a clinical decision support tool. It is not a substitute for professional medical diagnosis or qualified healthcare advice. Always consult a registered medical practitioner, obstetrician, or gynaecologist before making clinical decisions.";
  doc.setFillColor(255, 248, 235);
  doc.setDrawColor(200, 150, 0);
  const guideLines = doc.splitTextToSize(guideText, contentW - 10);
  const boxH2 = guideLines.length * 5 + 10;

  if (y + boxH2 > doc.internal.pageSize.getHeight() - 20) {
    doc.addPage();
    y = margin;
  }

  doc.roundedRect(margin, y, contentW, boxH2, 3, 3, "FD");
  doc.setFontSize(8);
  doc.setTextColor(140, 100, 0);
  doc.text(guideLines, margin + 5, y + 7);
  y += boxH2 + 8;

  // ── Footer ────────────────────────────────────────────────────────────────
  doc.setDrawColor(210, 100, 120);
  doc.line(margin, y, pageW - margin, y);
  y += 5;
  doc.setFontSize(7.5);
  doc.setTextColor(180, 100, 120);
  doc.setFont("helvetica", "italic");
  doc.text(
    `© ${new Date().getFullYear()} ${APP_NAME} — AI-Powered Maternal Health`,
    margin,
    y,
  );

  doc.save(`maternal_risk_report_${Date.now()}.pdf`);
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ReportPage() {
  const navigate = useNavigate();
  const [prediction, setPrediction] = useState<StoredPrediction | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredPrediction;
        setPrediction(parsed);
      }
    } catch {
      console.warn("Failed to parse stored prediction from localStorage.");
    }
  }, []);

  const reportDate = prediction
    ? new Date(prediction.timestamp).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

  const isHighRisk = prediction?.result.riskCategory === "High Risk";

  const handleDownloadPDF = async () => {
    if (!prediction) return;
    setIsPdfLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 100));
      const month = resolvePregnancyMonth(prediction);
      downloadPDF(prediction, reportDate, month);
    } finally {
      setIsPdfLoading(false);
    }
  };

  const handlePrint = () => window.print();
  const handleBack = () => navigate({ to: "/predict" as string });

  // ── No prediction ──────────────────────────────────────────────────────────

  if (!prediction) {
    return (
      <Layout>
        <div
          data-ocid="report.empty_state"
          className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4"
        >
          <div className="rounded-full bg-primary/10 p-6">
            <FileText className="w-12 h-12 text-primary" />
          </div>
          <div className="text-center max-w-md">
            <h2 className="text-xl font-display font-semibold text-foreground mb-2">
              No Report Available
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              No prediction data found. Please complete a risk assessment first,
              then return here to view and download your report.
            </p>
          </div>
          <Button
            data-ocid="report.go_to_predict_button"
            onClick={handleBack}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go to Prediction
          </Button>
        </div>
      </Layout>
    );
  }

  const { input, result } = prediction;

  // Resolve the best available pregnancy month — explicit > LMP-derived
  const pregnancyMonth = resolvePregnancyMonth(prediction);

  // ── Full report ────────────────────────────────────────────────────────────

  return (
    <Layout>
      <div
        data-ocid="report.page"
        className="max-w-3xl mx-auto px-4 py-8 space-y-6"
      >
        {/* Action bar */}
        <div
          data-ocid="report.action_bar"
          className="flex flex-wrap items-center justify-between gap-3 print:hidden"
        >
          <Button
            data-ocid="report.back_button"
            variant="ghost"
            onClick={handleBack}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Prediction
          </Button>
          <div className="flex gap-2">
            <Button
              data-ocid="report.print_button"
              variant="outline"
              onClick={handlePrint}
              className="gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </Button>
            <Button
              data-ocid="report.download_pdf_button"
              onClick={handleDownloadPDF}
              disabled={isPdfLoading}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              {isPdfLoading ? "Generating PDF…" : "Download PDF"}
            </Button>
          </div>
        </div>

        {/* ── Trimester header ── */}
        <TrimesterHeader result={result} pregnancyMonth={pregnancyMonth} />

        {/* ── Section 1: Report Header ── */}
        <Card
          data-ocid="report.header_card"
          className="elevation-card overflow-hidden"
        >
          <div
            className="px-6 py-5 border-b border-border"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.97 0.03 15 / 0.5), oklch(0.95 0.04 290 / 0.3))",
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-md shrink-0"
                  style={{ boxShadow: "0 4px 12px oklch(0.63 0.16 15 / 0.30)" }}
                >
                  <FileText size={22} className="text-primary-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-0.5">
                    Maternal Health Assessment
                  </p>
                  <CardTitle className="font-display text-xl text-foreground">
                    Pregnancy Risk Report
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {APP_NAME}
                  </p>
                </div>
              </div>
              <Badge
                variant="outline"
                className="text-xs shrink-0 border-primary/30 text-primary bg-primary/10"
              >
                AI Report
              </Badge>
            </div>
          </div>
          <CardContent className="pt-4">
            {/* Patient name row */}
            {input.patientName && (
              <div className="flex items-center gap-2 border border-primary/20 rounded-xl px-4 py-2.5 mb-4 bg-primary/5">
                <User size={16} className="text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Patient</p>
                  <p className="font-semibold text-foreground">
                    {input.patientName}
                  </p>
                </div>
                {input.lmpDate && (
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">LMP</p>
                    <p className="text-sm font-medium text-foreground">
                      {input.lmpDate}
                    </p>
                  </div>
                )}
              </div>
            )}
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Report Date</dt>
                <dd className="font-medium text-foreground">{reportDate}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Report ID</dt>
                <dd className="font-mono text-xs text-foreground">
                  MAT-{String(prediction.timestamp).slice(-8)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* ── Section 2: Clinical Parameters ── */}
        <Card data-ocid="report.patient_data_card" className="elevation-card">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              Clinical Parameters
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              9 antenatal parameters collected for this assessment
            </p>
          </CardHeader>
          <CardContent>
            <table className="w-full" aria-label="Patient clinical parameters">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide pb-2 w-1/2">
                    Parameter
                  </th>
                  <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide pb-2">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {CLINICAL_FIELDS.map((field) => (
                  <DataRow
                    key={field.key}
                    label={field.label}
                    value={field.format(input[field.key])}
                    unit={field.unit}
                  />
                ))}
              </tbody>
            </table>
            {input.patientNotes && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                  Clinical Notes
                </p>
                <p className="text-sm text-muted-foreground italic">
                  {input.patientNotes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Section 3: Risk Result ── */}
        <Card
          data-ocid="report.risk_result_card"
          className={`elevation-card border-2 ${isHighRisk ? "border-destructive/40" : "border-accent/40"}`}
        >
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              Risk Classification Result
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <RiskBadge category={result.riskCategory} />
              <div className="flex-1">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Risk Probability Score</span>
                  <span
                    data-ocid="report.probability_value"
                    className={`font-bold text-sm ${isHighRisk ? "text-destructive" : "text-accent"}`}
                  >
                    {(result.probability * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    data-ocid="report.probability_bar"
                    className={`h-full rounded-full transition-all duration-700 ${isHighRisk ? "bg-destructive" : "bg-accent"}`}
                    style={{
                      width: `${(result.probability * 100).toFixed(1)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
            <Separator />
            <div data-ocid="report.interpretation_section">
              <h4 className="text-sm font-semibold text-foreground mb-2">
                Clinical Interpretation
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {result.interpretation}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* ── Section 4: Pregnancy Suggestions (new primary section) ── */}
        <PregnancySuggestionsSection
          result={result}
          pregnancyMonth={pregnancyMonth}
        />

        {/* ── Section 5: Month checklist ── */}
        <MonthChecklistSection
          result={result}
          pregnancyMonth={pregnancyMonth}
        />

        {/* ── Section 6: Personalized advice ── */}
        <PersonalizedAdviceSection
          result={result}
          pregnancyMonth={pregnancyMonth}
          notes={input.patientNotes}
        />

        {/* ── Section 7: Your Action Plan (per-factor recommendations) ── */}
        <ActionPlanSection input={input} />

        {/* ── Section 8: Medical Guidance ── */}
        <Card
          data-ocid="report.disclaimer_card"
          className="bg-primary/5 border-primary/20"
        >
          <CardContent className="pt-5">
            <div className="flex gap-3">
              <Info
                className="w-5 h-5 text-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-1">
                  Important Medical Guidance
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This AI-generated report is a{" "}
                  <strong>clinical decision support tool</strong> designed to
                  assist healthcare providers. It is{" "}
                  <strong>not a substitute</strong> for professional medical
                  diagnosis, clinical judgment, or qualified healthcare advice.
                  Always consult a registered medical practitioner,
                  obstetrician, or gynaecologist before making any clinical
                  decisions.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bottom action bar */}
        <div
          className="flex flex-wrap justify-end gap-3 print:hidden pb-4"
          data-ocid="report.bottom_actions"
        >
          <Button
            data-ocid="report.bottom_print_button"
            variant="outline"
            onClick={handlePrint}
            className="gap-2"
          >
            <Printer className="w-4 h-4" />
            Print
          </Button>
          <Button
            data-ocid="report.bottom_download_pdf_button"
            onClick={handleDownloadPDF}
            disabled={isPdfLoading}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            {isPdfLoading ? "Generating PDF…" : "Download PDF"}
          </Button>
        </div>
      </div>
    </Layout>
  );
}

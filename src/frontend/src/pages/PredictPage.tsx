/**
 * PredictPage.tsx — Manual pregnancy risk prediction form.
 *
 * Patient Information section (name, LMP date, notes) comes first,
 * followed by the 9 clinical parameters. Real-time gestational age
 * calculation from LMP date. After a prediction the result card shows
 * along with a per-factor Recommendations panel highlighting only the
 * factors that triggered as high-risk for this patient.
 */

import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Baby,
  Calendar,
  CheckCircle2,
  Download,
  Loader2,
  Stethoscope,
  User,
} from "lucide-react";
import { useState } from "react";
import { createActor } from "../backend";
import { useAuth } from "../hooks/useAuth";
import { runPrediction, savePrediction } from "../services/backend";
import type {
  PredictionRecord,
  PredictionResult,
  PregnancyInput,
} from "../types";

// ─── High-risk factor thresholds & advice ────────────────────────────────────

export interface RiskFactor {
  id: string;
  label: string;
  value: string;
  why: string;
  tips: string[];
}

/**
 * Evaluates the input and returns ONLY the factors that are at high risk
 * for this specific patient.
 */
export function getHighRiskFactors(input: PregnancyInput): RiskFactor[] {
  const factors: RiskFactor[] = [];
  const age = Number(input.age);
  const sBP = Number(input.systolicBP);
  const dBP = Number(input.diastolicBP);
  const hgb = Number(input.hemoglobin);
  const bmi = Number(input.bmi);
  const anc = Number(input.ancVisits);

  if (age < 18) {
    factors.push({
      id: "age_young",
      label: "Young Maternal Age (< 18 years)",
      value: `${age} years`,
      why: "Pregnancy below 18 carries higher risks of preeclampsia, preterm birth, and low birth weight due to incomplete physical development.",
      tips: [
        "Schedule more frequent antenatal check-ups — at least every 2 weeks.",
        "Ensure adequate nutrition with iron, folic acid, and calcium supplements.",
        "Seek adolescent-friendly antenatal counselling and emotional support.",
        "Discuss risks and delivery plan explicitly with a specialist obstetrician.",
      ],
    });
  }

  if (age > 35) {
    factors.push({
      id: "age_advanced",
      label: "Advanced Maternal Age (> 35 years)",
      value: `${age} years`,
      why: "Age above 35 increases risk of gestational diabetes, hypertension, chromosomal abnormalities, and caesarean delivery.",
      tips: [
        "Undergo genetic counselling and consider chromosomal screening (NIPT / amniocentesis).",
        "Monitor blood pressure at every antenatal visit.",
        "Complete the glucose challenge test early (before 24 weeks).",
        "Discuss delivery method and potential interventions with your obstetrician.",
      ],
    });
  }

  if (sBP > 140) {
    factors.push({
      id: "systolic_bp",
      label: "High Systolic Blood Pressure",
      value: `${sBP} mmHg`,
      why: "Systolic BP above 140 mmHg is a diagnostic threshold for hypertension in pregnancy, which can progress to preeclampsia — a life-threatening condition.",
      tips: [
        "Reduce sodium (salt) intake — aim for less than 5 g per day.",
        "Rest in left lateral position to improve uterine blood flow.",
        "Monitor BP twice daily at home and record readings in a diary.",
        "Contact your doctor immediately if BP exceeds 160/110 or symptoms appear (headache, visual changes, swelling).",
      ],
    });
  }

  if (dBP > 90) {
    factors.push({
      id: "diastolic_bp",
      label: "High Diastolic Blood Pressure",
      value: `${dBP} mmHg`,
      why: "Diastolic BP above 90 mmHg indicates diastolic hypertension, which raises the risk of placental abruption and poor fetal growth.",
      tips: [
        "Avoid caffeine, smoking, and high-stress situations.",
        "Elevate feet when resting to reduce peripheral resistance.",
        "Discuss antihypertensive medication with your doctor if persistently elevated.",
        "Attend all scheduled ultrasound scans to monitor fetal growth.",
      ],
    });
  }

  if (hgb < 11) {
    factors.push({
      id: "hemoglobin",
      label: "Low Haemoglobin (Anaemia)",
      value: `${hgb.toFixed(1)} g/dL`,
      why: "Haemoglobin below 11 g/dL indicates anaemia, which reduces oxygen supply to the baby and increases risk of preterm labour and postpartum haemorrhage.",
      tips: [
        "Take prescribed iron supplements (ferrous sulfate) twice daily with vitamin C juice to improve absorption.",
        "Eat iron-rich foods daily: green leafy vegetables (spinach, methi), lentils, dates, jaggery, and red meat.",
        "Avoid tea or coffee within 1 hour of meals — tannins block iron absorption.",
        "Re-check haemoglobin levels every 4 weeks to monitor response to treatment.",
      ],
    });
  }

  if (bmi > 30) {
    factors.push({
      id: "bmi",
      label: "High BMI (Obesity)",
      value: `${bmi.toFixed(1)} kg/m²`,
      why: "BMI above 30 significantly raises the risk of gestational diabetes, hypertension, thrombosis, and complications during delivery.",
      tips: [
        "Work with a registered dietitian to create a calorie-controlled but nutrient-rich meal plan.",
        "Target moderate physical activity — 30 minutes of brisk walking daily is safe and beneficial.",
        "Attend gestational diabetes screening (GCT) early — at 16–18 weeks rather than waiting until 24–28.",
        "Discuss weight gain targets with your doctor — recommended gain is 5–9 kg for obese mothers.",
      ],
    });
  }

  if (input.diabetes) {
    factors.push({
      id: "diabetes",
      label: "Gestational Diabetes",
      value: "Present",
      why: "Gestational diabetes raises risk of macrosomia (large baby), preeclampsia, caesarean delivery, and type 2 diabetes later in life for both mother and child.",
      tips: [
        "Monitor fasting and post-meal blood glucose daily — keep fasting < 95 mg/dL, 2-hour post-meal < 120 mg/dL.",
        "Follow a low glycaemic index diet: whole grains, legumes, vegetables; avoid refined sugar, white bread, and sweets.",
        "Discuss insulin or oral hypoglycaemic therapy with your doctor if diet alone is not sufficient.",
        "Schedule fetal growth scans every 4 weeks to detect macrosomia early.",
      ],
    });
  }

  if (anc < 4) {
    factors.push({
      id: "anc_visits",
      label: "Insufficient Prenatal Visits",
      value: `${anc} visit${anc !== 1 ? "s" : ""}`,
      why: "Fewer than 4 ANC visits means critical screenings may have been missed, including early detection of anaemia, hypertension, and fetal growth problems.",
      tips: [
        "Immediately schedule all overdue antenatal appointments — aim for the WHO-recommended minimum of 8 visits.",
        "Ensure the following are completed as soon as possible: blood tests (CBC, blood group), urine culture, and ultrasound scans.",
        "Do not miss any upcoming visits — increasing visit frequency at this stage is essential.",
        "Contact your nearest Primary Health Centre or hospital if transportation or access is a barrier.",
      ],
    });
  }

  if (input.prevCSection) {
    factors.push({
      id: "prev_csection",
      label: "Previous Caesarean Section",
      value: "Yes",
      why: "A prior C-section increases risk of uterine rupture, placenta previa/accreta, and complications in subsequent pregnancies.",
      tips: [
        "Discuss VBAC (vaginal birth after caesarean) eligibility with your obstetrician early.",
        "Schedule serial ultrasounds to check placental location and uterine scar integrity.",
        "Deliver at a hospital with full surgical and NICU facilities.",
        "Report immediately if you experience abdominal pain in the scar area, heavy bleeding, or decreased fetal movement.",
      ],
    });
  }

  return factors;
}

// ─── Gestational age helpers ──────────────────────────────────────────────────

function calcGestationalWeeks(lmpDateStr: string): number | null {
  if (!lmpDateStr) return null;
  const lmp = new Date(lmpDateStr);
  if (Number.isNaN(lmp.getTime())) return null;
  const today = new Date();
  const diffMs = today.getTime() - lmp.getTime();
  if (diffMs < 0) return null;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 7));
}

function gestationalLabel(weeks: number | null): string | null {
  if (weeks === null) return null;
  if (weeks <= 13) return `${weeks} weeks — 1st Trimester`;
  if (weeks <= 26) return `${weeks} weeks — 2nd Trimester`;
  if (weeks <= 40) return `${weeks} weeks — 3rd Trimester`;
  return `${weeks} weeks`;
}

// ─── Helpers — month / trimester ─────────────────────────────────────────────

function trimesterFromMonth(month: number): string {
  if (month <= 3) return "1st Trimester";
  if (month <= 6) return "2nd Trimester";
  return "3rd Trimester";
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormState {
  patientName: string;
  patientNotes: string;
  lmpDate: string;
  pregnancyMonth: string;
  age: string;
  systolicBP: string;
  diastolicBP: string;
  hemoglobin: string;
  bmi: string;
  diabetes: string;
  parity: string;
  prevCSection: string;
  ancVisits: string;
}

interface FormErrors {
  patientName?: string;
  age?: string;
  systolicBP?: string;
  diastolicBP?: string;
  hemoglobin?: string;
  bmi?: string;
  diabetes?: string;
  parity?: string;
  prevCSection?: string;
  ancVisits?: string;
}

// ─── Validation ────────────────────────────────────────────────────────────────

function validateNumber(
  value: string,
  label: string,
  min: number,
  max: number,
  isFloat = false,
): string | undefined {
  if (value.trim() === "") return `${label} is required.`;
  const n = isFloat ? Number.parseFloat(value) : Number.parseInt(value, 10);
  if (Number.isNaN(n)) return `${label} must be a number.`;
  if (n < min || n > max) return `${label} must be between ${min} and ${max}.`;
}

function validateForm(form: FormState): FormErrors {
  return {
    patientName: !form.patientName.trim()
      ? "Patient name is required."
      : undefined,
    age: validateNumber(form.age, "Age", 10, 60),
    systolicBP: validateNumber(form.systolicBP, "Systolic BP", 60, 200),
    diastolicBP: validateNumber(form.diastolicBP, "Diastolic BP", 40, 130),
    hemoglobin: validateNumber(form.hemoglobin, "Hemoglobin", 5, 20, true),
    bmi: validateNumber(form.bmi, "BMI", 10, 50, true),
    diabetes: form.diabetes === "" ? "Diabetes status is required." : undefined,
    parity: validateNumber(form.parity, "Parity", 0, 10),
    prevCSection:
      form.prevCSection === "" ? "Previous C-Section is required." : undefined,
    ancVisits: validateNumber(form.ancVisits, "ANC Visits", 0, 20),
  };
}

function formToInput(form: FormState): PregnancyInput {
  const month = form.pregnancyMonth
    ? Number.parseInt(form.pregnancyMonth, 10)
    : undefined;
  return {
    patientName: form.patientName.trim() || undefined,
    patientNotes: form.patientNotes.trim() || undefined,
    lmpDate: form.lmpDate || undefined,
    pregnancyMonth: month && !Number.isNaN(month) ? month : undefined,
    age: BigInt(Number.parseInt(form.age, 10)),
    systolicBP: BigInt(Number.parseInt(form.systolicBP, 10)),
    diastolicBP: BigInt(Number.parseInt(form.diastolicBP, 10)),
    hemoglobin: Number.parseFloat(form.hemoglobin),
    bmi: Number.parseFloat(form.bmi),
    diabetes: form.diabetes === "yes",
    parity: BigInt(Number.parseInt(form.parity, 10)),
    prevCSection: form.prevCSection === "yes",
    ancVisits: BigInt(Number.parseInt(form.ancVisits, 10)),
  };
}

const REPORT_KEY = "pregnancy_ai_last_prediction";

// ─── Sub-components ───────────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      className="text-xs text-destructive mt-1"
      data-ocid="predict.field_error"
    >
      {message}
    </p>
  );
}

/** Trimester info chip shown in the result */
function TrimesterChip({
  result,
  pregnancyMonth,
}: {
  result: PredictionResult;
  pregnancyMonth?: number;
}) {
  const weeks = Number(result.gestationalAgeWeeks);
  const lmpTrimester = result.trimester;
  const trimester =
    lmpTrimester || (pregnancyMonth ? trimesterFromMonth(pregnancyMonth) : "");
  if (!trimester && !weeks) return null;

  const monthLabel = pregnancyMonth
    ? `Month ${pregnancyMonth}`
    : weeks > 0
      ? `Week ${weeks}`
      : null;

  const chipColors =
    trimester === "1st Trimester"
      ? "bg-secondary/15 text-secondary-foreground border-secondary/30"
      : trimester === "2nd Trimester"
        ? "bg-primary/15 text-primary border-primary/30"
        : "bg-accent/15 text-accent border-accent/30";

  return (
    <div
      className={`inline-flex items-center gap-2 border rounded-full px-4 py-1.5 text-sm font-medium ${chipColors}`}
      data-ocid="predict.trimester_chip"
    >
      <Baby size={14} />
      {trimester}
      {monthLabel ? ` — ${monthLabel}` : ""}
    </div>
  );
}

// ─── Recommendations Panel ────────────────────────────────────────────────────

function RecommendationsPanel({
  input,
  isHighRisk,
}: {
  input: PregnancyInput;
  isHighRisk: boolean;
}) {
  const factors = getHighRiskFactors(input);

  if (!isHighRisk && factors.length === 0) {
    // Low risk — show general wellness
    return (
      <Card
        className="mt-6 border-accent/40 overflow-hidden"
        data-ocid="predict.recommendations_panel"
      >
        <div className="h-1.5 w-full bg-accent" />
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2 text-accent">
            <CheckCircle2 className="w-5 h-5" />
            All Clear — Wellness Recommendations
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            No high-risk factors detected. Here are general tips to maintain a
            healthy pregnancy.
          </p>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2" data-ocid="predict.wellness_tips_list">
            {[
              "Continue taking folic acid, iron, and calcium supplements as prescribed.",
              "Attend all scheduled antenatal visits — at least 8 over the course of your pregnancy.",
              "Maintain a balanced diet rich in leafy greens, legumes, dairy, and lean protein.",
              "Stay active with 30 minutes of light exercise (walking, yoga) most days.",
              "Monitor fetal movements daily from week 22 onwards — 10 kicks in 2 hours is reassuring.",
              "Avoid alcohol, tobacco, and over-the-counter medications without medical advice.",
            ].map((tip, idx) => (
              <li
                key={tip}
                className="flex items-start gap-2.5 bg-accent/5 border border-accent/20 rounded-lg px-3 py-2 text-sm text-foreground"
                data-ocid={`predict.wellness_tip.${idx + 1}`}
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

  if (factors.length === 0) return null;

  return (
    <Card
      className="mt-6 border-orange-400/50 overflow-hidden"
      data-ocid="predict.recommendations_panel"
    >
      <div className="h-1.5 w-full bg-orange-400" />
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-orange-600" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-orange-700">
              Action Required — {factors.length} High-Risk Factor
              {factors.length > 1 ? "s" : ""} Detected
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Targeted recommendations for each flagged factor below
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
            data-ocid={`predict.risk_factor.${idx + 1}`}
          >
            {/* Factor heading */}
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

              {/* Tips */}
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
          These recommendations are AI-generated and do not replace advice from
          a qualified healthcare professional.
        </p>
      </CardContent>
    </Card>
  );
}

/** Warm result card shown after prediction */
function ResultCard({
  result,
  patientName,
  record,
  pregnancyMonth,
  input,
  onDownload,
}: {
  result: PredictionResult;
  patientName: string;
  record: PredictionRecord | null;
  pregnancyMonth?: number;
  input: PregnancyInput;
  onDownload: () => void;
}) {
  const isHighRisk = result.riskCategory === "High Risk";
  const probabilityPct = Math.round(result.probability * 100);

  return (
    <>
      <Card
        className="border-2 mt-8 overflow-hidden"
        style={
          isHighRisk
            ? { borderColor: "oklch(var(--destructive))" }
            : { borderColor: "oklch(var(--accent))" }
        }
        data-ocid="predict.result_card"
      >
        {/* Colored top stripe */}
        <div
          className={`h-2 w-full ${isHighRisk ? "bg-destructive" : "bg-accent"}`}
        />

        <CardContent className="pt-6 pb-8">
          {/* Patient name prominently */}
          {patientName && (
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5">
                <User size={14} className="text-primary" />
                <span className="text-sm font-semibold text-primary">
                  {patientName}
                </span>
              </div>
            </div>
          )}

          {/* Trimester info */}
          <div className="flex justify-center mb-4">
            <TrimesterChip result={result} pregnancyMonth={pregnancyMonth} />
          </div>

          {/* Risk badge + probability */}
          <div className="flex flex-col items-center gap-3 text-center mb-6">
            <div className="flex items-center gap-2">
              {isHighRisk ? (
                <AlertTriangle
                  className="h-8 w-8 text-destructive"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="h-8 w-8 text-accent"
                  aria-hidden="true"
                />
              )}
              <Badge
                variant={isHighRisk ? "destructive" : "default"}
                className={`text-xl px-6 py-2 font-semibold rounded-full ${
                  !isHighRisk ? "bg-accent text-accent-foreground" : ""
                }`}
                data-ocid="predict.risk_badge"
              >
                {result.riskCategory}
              </Badge>
            </div>

            <div className="mt-2">
              <span
                className={`text-6xl font-display font-bold ${
                  isHighRisk ? "text-destructive" : "text-accent"
                }`}
                data-ocid="predict.probability_display"
              >
                {probabilityPct}%
              </span>
              <p className="text-sm text-muted-foreground mt-1">
                Confidence score
              </p>
            </div>
          </div>

          {/* Interpretation */}
          <div className="bg-muted/40 rounded-xl p-4 mb-6">
            <p className="text-sm font-semibold text-foreground mb-1">
              Clinical Interpretation
            </p>
            <p
              className="text-sm text-muted-foreground leading-relaxed"
              data-ocid="predict.interpretation_text"
            >
              {result.interpretation}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              variant="outline"
              onClick={onDownload}
              disabled={!record}
              className="gap-2"
              data-ocid="predict.download_report_button"
            >
              <Download className="h-4 w-4" />
              Download Report
            </Button>
          </div>

          {!record && (
            <p className="text-xs text-muted-foreground text-center mt-3">
              Saving to history…
            </p>
          )}
        </CardContent>
      </Card>

      {/* Per-factor recommendations panel — outside the result card */}
      <RecommendationsPanel input={input} isHighRisk={isHighRisk} />
    </>
  );
}

// ─── Form field helpers ───────────────────────────────────────────────────────

interface NumberFieldProps {
  id: string;
  label: string;
  unit?: string;
  value: string;
  min: number;
  max: number;
  step?: string;
  placeholder?: string;
  error?: string;
  ocid: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
}

function NumberField({
  id,
  label,
  unit,
  value,
  min,
  max,
  step = "1",
  placeholder,
  error,
  ocid,
  onChange,
  onBlur,
}: NumberFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
        {unit && (
          <span className="text-muted-foreground font-normal ml-1">
            ({unit})
          </span>
        )}
      </Label>
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        placeholder={placeholder ?? `${min}–${max}`}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={
          error ? "border-destructive focus-visible:ring-destructive" : ""
        }
        data-ocid={ocid}
      />
      <FieldError message={error} />
    </div>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  ocid: string;
  onChange: (v: string) => void;
}

function YesNoField({
  id,
  label,
  value,
  error,
  ocid,
  onChange,
}: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id={id}
          className={error ? "border-destructive" : ""}
          data-ocid={ocid}
        >
          <SelectValue placeholder="Select…" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="no">No</SelectItem>
          <SelectItem value="yes">Yes</SelectItem>
        </SelectContent>
      </Select>
      <FieldError message={error} />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PredictPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const { actor } = useActor(createActor);

  const [form, setForm] = useState<FormState>({
    patientName: "",
    patientNotes: "",
    lmpDate: "",
    pregnancyMonth: "",
    age: "",
    systolicBP: "",
    diastolicBP: "",
    hemoglobin: "",
    bmi: "",
    diabetes: "",
    parity: "",
    prevCSection: "",
    ancVisits: "",
  });

  const [touched, setTouched] = useState<
    Partial<Record<keyof FormState, boolean>>
  >({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [predictionResult, setPredictionResult] =
    useState<PredictionResult | null>(null);
  const [predictionInput, setPredictionInput] = useState<PregnancyInput | null>(
    null,
  );
  const [savedRecord, setSavedRecord] = useState<PredictionRecord | null>(null);

  function setField(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      const updated = { ...form, [field]: value };
      const freshErrors = validateForm(updated);
      setErrors((prev) => ({
        ...prev,
        [field]: freshErrors[field as keyof FormErrors],
      }));
    }
  }

  function handleBlur(field: keyof FormState) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const freshErrors = validateForm(form);
    setErrors((prev) => ({
      ...prev,
      [field]: freshErrors[field as keyof FormErrors],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const allTouched: Partial<Record<keyof FormState, boolean>> = {};
    for (const k of Object.keys(form)) {
      allTouched[k as keyof FormState] = true;
    }
    setTouched(allTouched);

    const freshErrors = validateForm(form);
    setErrors(freshErrors);
    const hasErrors = Object.values(freshErrors).some(Boolean);
    if (hasErrors) return;

    if (!actor) {
      setSubmitError("Backend not available. Please refresh the page.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setPredictionResult(null);
    setPredictionInput(null);
    setSavedRecord(null);

    const input = formToInput(form);

    try {
      const result = await runPrediction(actor, input);
      setPredictionResult(result);
      setPredictionInput(input);

      // Always save locally immediately so ReportPage can use the data
      const localRecord = { input, result, timestamp: Date.now() };
      localStorage.setItem(REPORT_KEY, JSON.stringify(localRecord));

      if (token) {
        // Also attempt to persist to backend (fire-and-forget; local is already set)
        savePrediction(actor, token, input)
          .then((record) => {
            setSavedRecord(record);
            // Overwrite local with the full backend record (includes id, userId)
            localStorage.setItem(REPORT_KEY, JSON.stringify(record));
          })
          .catch((err) => {
            console.warn("Failed to save prediction to backend history:", err);
            // Local copy still intact — set a dummy record so report button enables
            setSavedRecord({ input, result, id: "", userId: "" as never });
          });
      } else {
        // Not authenticated — local save complete; enable report button
        setSavedRecord({ input, result, id: "", userId: "" as never });
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Prediction failed. Please try again.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDownloadReport() {
    if (savedRecord) {
      localStorage.setItem(REPORT_KEY, JSON.stringify(savedRecord));
    }
    navigate({ to: "/report" as string });
  }

  // Gestational age from LMP
  const gestWeeks = calcGestationalWeeks(form.lmpDate);
  const gestLabel = gestationalLabel(gestWeeks);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Back button */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ to: "/dashboard" as string })}
            className="gap-1 text-muted-foreground"
            data-ocid="predict.back_to_dashboard_button"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Button>
        </div>

        {/* Page header */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center">
            <Stethoscope className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-semibold text-foreground">
            New Risk Assessment
          </h1>
        </div>
        <p className="text-muted-foreground text-sm mb-8">
          Enter patient details and antenatal care data to classify pregnancy
          risk using our AI model.
        </p>

        {/* ── Form ── */}
        <Card className="elevation-card">
          <CardContent className="p-0">
            <form onSubmit={handleSubmit} noValidate>
              {/* ── Section: Patient Information ── */}
              <div
                className="px-6 pt-6 pb-5 border-b border-border/60"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.97 0.03 15 / 0.4), oklch(0.97 0.02 40 / 0.3))",
                }}
              >
                <CardHeader className="p-0 mb-4">
                  <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                    <User size={16} className="text-primary" />
                    Patient Information
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    Basic patient details for the report
                  </p>
                </CardHeader>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Patient Name — required */}
                  <div className="flex flex-col gap-1 sm:col-span-2">
                    <Label
                      htmlFor="patientName"
                      className="text-sm font-medium"
                    >
                      Patient Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="patientName"
                      data-ocid="predict.patient_name_input"
                      type="text"
                      placeholder="e.g. Priya Sharma"
                      value={form.patientName}
                      onChange={(e) => setField("patientName", e.target.value)}
                      onBlur={() => handleBlur("patientName")}
                      className={
                        touched.patientName && errors.patientName
                          ? "border-destructive focus-visible:ring-destructive"
                          : ""
                      }
                    />
                    <FieldError
                      message={
                        touched.patientName ? errors.patientName : undefined
                      }
                    />
                  </div>

                  {/* LMP Date */}
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="lmpDate" className="text-sm font-medium">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-primary/70" />
                        Last Menstrual Period (LMP){" "}
                        <span className="text-muted-foreground font-normal text-xs">
                          (optional)
                        </span>
                      </span>
                    </Label>
                    <Input
                      id="lmpDate"
                      data-ocid="predict.lmp_date_input"
                      type="date"
                      value={form.lmpDate}
                      max={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setField("lmpDate", e.target.value)}
                    />
                    {gestLabel && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <Baby size={12} className="text-primary shrink-0" />
                        <p className="text-xs text-primary font-medium">
                          Gestational Age: {gestLabel}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Pregnancy Month — direct selection */}
                  <div className="flex flex-col gap-1">
                    <Label
                      htmlFor="pregnancyMonth"
                      className="text-sm font-medium"
                    >
                      <span className="flex items-center gap-1.5">
                        <Baby size={13} className="text-primary/70" />
                        Pregnancy Month{" "}
                        <span className="text-muted-foreground font-normal text-xs">
                          (optional)
                        </span>
                      </span>
                    </Label>
                    <Select
                      value={form.pregnancyMonth}
                      onValueChange={(v) => setField("pregnancyMonth", v)}
                    >
                      <SelectTrigger
                        id="pregnancyMonth"
                        data-ocid="predict.pregnancy_month_select"
                      >
                        <SelectValue placeholder="Select month…" />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                          <SelectItem key={m} value={String(m)}>
                            Month {m}
                            <span className="ml-2 text-muted-foreground text-xs">
                              {m <= 3
                                ? "(1st Trimester)"
                                : m <= 6
                                  ? "(2nd Trimester)"
                                  : "(3rd Trimester)"}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.pregnancyMonth && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <Baby size={12} className="text-primary shrink-0" />
                        <p className="text-xs text-primary font-medium">
                          {trimesterFromMonth(
                            Number.parseInt(form.pregnancyMonth, 10),
                          )}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  <div className="flex flex-col gap-1 sm:col-span-2">
                    <Label
                      htmlFor="patientNotes"
                      className="text-sm font-medium"
                    >
                      Additional Notes{" "}
                      <span className="text-muted-foreground font-normal text-xs">
                        (optional)
                      </span>
                    </Label>
                    <Textarea
                      id="patientNotes"
                      data-ocid="predict.notes_textarea"
                      placeholder="e.g. Twin pregnancy, referred from rural clinic"
                      value={form.patientNotes}
                      onChange={(e) => setField("patientNotes", e.target.value)}
                      className="resize-none h-[70px] min-h-[70px] py-2 text-sm"
                      rows={2}
                    />
                  </div>
                </div>
              </div>

              {/* ── Section: Clinical Parameters ── */}
              <div className="px-6 pt-5 pb-6">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-primary/40 inline-block rounded-full" />
                  Clinical Parameters
                </p>

                {/* Demographics */}
                <p className="text-xs font-semibold text-primary/70 uppercase tracking-wider mb-3">
                  Demographics
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <NumberField
                    id="age"
                    label="Age"
                    unit="years"
                    value={form.age}
                    min={10}
                    max={60}
                    placeholder="e.g. 28"
                    error={touched.age ? errors.age : undefined}
                    ocid="predict.age_input"
                    onChange={(v) => setField("age", v)}
                    onBlur={() => handleBlur("age")}
                  />
                  <NumberField
                    id="parity"
                    label="Parity"
                    unit="previous births"
                    value={form.parity}
                    min={0}
                    max={10}
                    placeholder="e.g. 2"
                    error={touched.parity ? errors.parity : undefined}
                    ocid="predict.parity_input"
                    onChange={(v) => setField("parity", v)}
                    onBlur={() => handleBlur("parity")}
                  />
                </div>

                {/* Vital Signs */}
                <p className="text-xs font-semibold text-primary/70 uppercase tracking-wider mb-3">
                  Vital Signs
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <NumberField
                    id="systolicBP"
                    label="Systolic Blood Pressure"
                    unit="mmHg"
                    value={form.systolicBP}
                    min={60}
                    max={200}
                    placeholder="e.g. 120"
                    error={touched.systolicBP ? errors.systolicBP : undefined}
                    ocid="predict.systolic_bp_input"
                    onChange={(v) => setField("systolicBP", v)}
                    onBlur={() => handleBlur("systolicBP")}
                  />
                  <NumberField
                    id="diastolicBP"
                    label="Diastolic Blood Pressure"
                    unit="mmHg"
                    value={form.diastolicBP}
                    min={40}
                    max={130}
                    placeholder="e.g. 80"
                    error={touched.diastolicBP ? errors.diastolicBP : undefined}
                    ocid="predict.diastolic_bp_input"
                    onChange={(v) => setField("diastolicBP", v)}
                    onBlur={() => handleBlur("diastolicBP")}
                  />
                  <NumberField
                    id="hemoglobin"
                    label="Hemoglobin"
                    unit="g/dL"
                    value={form.hemoglobin}
                    min={5}
                    max={20}
                    step="0.1"
                    placeholder="e.g. 11.5"
                    error={touched.hemoglobin ? errors.hemoglobin : undefined}
                    ocid="predict.hemoglobin_input"
                    onChange={(v) => setField("hemoglobin", v)}
                    onBlur={() => handleBlur("hemoglobin")}
                  />
                  <NumberField
                    id="bmi"
                    label="BMI"
                    unit="kg/m²"
                    value={form.bmi}
                    min={10}
                    max={50}
                    step="0.1"
                    placeholder="e.g. 24.5"
                    error={touched.bmi ? errors.bmi : undefined}
                    ocid="predict.bmi_input"
                    onChange={(v) => setField("bmi", v)}
                    onBlur={() => handleBlur("bmi")}
                  />
                </div>

                {/* Medical History */}
                <p className="text-xs font-semibold text-primary/70 uppercase tracking-wider mb-3">
                  Medical History
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <YesNoField
                    id="diabetes"
                    label="Diabetes"
                    value={form.diabetes}
                    error={touched.diabetes ? errors.diabetes : undefined}
                    ocid="predict.diabetes_select"
                    onChange={(v) => {
                      setField("diabetes", v);
                      setTouched((p) => ({ ...p, diabetes: true }));
                    }}
                  />
                  <YesNoField
                    id="prevCSection"
                    label="Previous C-Section"
                    value={form.prevCSection}
                    error={
                      touched.prevCSection ? errors.prevCSection : undefined
                    }
                    ocid="predict.prev_csection_select"
                    onChange={(v) => {
                      setField("prevCSection", v);
                      setTouched((p) => ({ ...p, prevCSection: true }));
                    }}
                  />
                  <NumberField
                    id="ancVisits"
                    label="ANC Visits"
                    unit="total visits"
                    value={form.ancVisits}
                    min={0}
                    max={20}
                    placeholder="e.g. 4"
                    error={touched.ancVisits ? errors.ancVisits : undefined}
                    ocid="predict.anc_visits_input"
                    onChange={(v) => setField("ancVisits", v)}
                    onBlur={() => handleBlur("ancVisits")}
                  />
                </div>

                {/* Submit error */}
                {submitError && (
                  <div
                    className="bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-xl px-4 py-3 mb-4"
                    data-ocid="predict.error_state"
                  >
                    {submitError}
                  </div>
                )}

                {/* Not-authenticated note */}
                {!token && (
                  <p className="text-xs text-muted-foreground bg-muted/40 border border-border rounded-lg px-3 py-2 mb-4">
                    ⓘ You are not signed in. Results will be saved locally on
                    this device only. Sign in to save your history permanently.
                  </p>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full gap-2 transition-smooth font-semibold py-5 rounded-xl"
                  data-ocid="predict.submit_button"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analysing…
                    </>
                  ) : (
                    <>
                      <Stethoscope className="h-4 w-4" />
                      Run Prediction
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Loading skeleton */}
        {isSubmitting && (
          <div className="mt-8 space-y-3" data-ocid="predict.loading_state">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-4 w-72" />
          </div>
        )}

        {/* Result card + recommendations */}
        {predictionResult && predictionInput && !isSubmitting && (
          <ResultCard
            result={predictionResult}
            patientName={form.patientName}
            record={savedRecord}
            pregnancyMonth={
              form.pregnancyMonth
                ? Number.parseInt(form.pregnancyMonth, 10)
                : undefined
            }
            input={predictionInput}
            onDownload={handleDownloadReport}
          />
        )}
      </div>
    </Layout>
  );
}

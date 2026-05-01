import { c as createLucideIcon, j as jsxRuntimeExports, f as cn, a as useNavigate, u as useAuth, b as useActor, r as reactExports, B as Button, L as Label, m as Input, k as Baby, S as Skeleton, h as runPrediction, s as savePrediction, C as CircleCheck, e as createActor } from "./index-D9WhgZj-.js";
import { L as Layout, S as Stethoscope, U as User } from "./Layout-DuElQiMZ.js";
import { B as Badge } from "./badge-CgqjA27Y.js";
import { C as Card, a as CardContent, b as CardHeader, c as CardTitle } from "./card-CFNp0gM9.js";
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./select-C7aeikEn.js";
import { L as LoaderCircle, D as Download } from "./loader-circle-cYExl50q.js";
import { A as Activity } from "./activity-DdWJMzLV.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
  ["path", { d: "M19 12H5", key: "x3x0zl" }]
];
const ArrowLeft = createLucideIcon("arrow-left", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M8 2v4", key: "1cmpym" }],
  ["path", { d: "M16 2v4", key: "4m81vk" }],
  ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2", key: "1hopcy" }],
  ["path", { d: "M3 10h18", key: "8toen8" }]
];
const Calendar = createLucideIcon("calendar", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
];
const TriangleAlert = createLucideIcon("triangle-alert", __iconNode);
function Textarea({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "textarea",
    {
      "data-slot": "textarea",
      className: cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      ),
      ...props
    }
  );
}
function getHighRiskFactors(input) {
  const factors = [];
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
        "Discuss risks and delivery plan explicitly with a specialist obstetrician."
      ]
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
        "Discuss delivery method and potential interventions with your obstetrician."
      ]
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
        "Contact your doctor immediately if BP exceeds 160/110 or symptoms appear (headache, visual changes, swelling)."
      ]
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
        "Attend all scheduled ultrasound scans to monitor fetal growth."
      ]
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
        "Re-check haemoglobin levels every 4 weeks to monitor response to treatment."
      ]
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
        "Discuss weight gain targets with your doctor — recommended gain is 5–9 kg for obese mothers."
      ]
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
        "Schedule fetal growth scans every 4 weeks to detect macrosomia early."
      ]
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
        "Contact your nearest Primary Health Centre or hospital if transportation or access is a barrier."
      ]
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
        "Report immediately if you experience abdominal pain in the scar area, heavy bleeding, or decreased fetal movement."
      ]
    });
  }
  return factors;
}
function calcGestationalWeeks(lmpDateStr) {
  if (!lmpDateStr) return null;
  const lmp = new Date(lmpDateStr);
  if (Number.isNaN(lmp.getTime())) return null;
  const today = /* @__PURE__ */ new Date();
  const diffMs = today.getTime() - lmp.getTime();
  if (diffMs < 0) return null;
  return Math.floor(diffMs / (1e3 * 60 * 60 * 24 * 7));
}
function gestationalLabel(weeks) {
  if (weeks === null) return null;
  if (weeks <= 13) return `${weeks} weeks — 1st Trimester`;
  if (weeks <= 26) return `${weeks} weeks — 2nd Trimester`;
  if (weeks <= 40) return `${weeks} weeks — 3rd Trimester`;
  return `${weeks} weeks`;
}
function trimesterFromMonth(month) {
  if (month <= 3) return "1st Trimester";
  if (month <= 6) return "2nd Trimester";
  return "3rd Trimester";
}
function validateNumber(value, label, min, max, isFloat = false) {
  if (value.trim() === "") return `${label} is required.`;
  const n = isFloat ? Number.parseFloat(value) : Number.parseInt(value, 10);
  if (Number.isNaN(n)) return `${label} must be a number.`;
  if (n < min || n > max) return `${label} must be between ${min} and ${max}.`;
}
function validateForm(form) {
  return {
    patientName: !form.patientName.trim() ? "Patient name is required." : void 0,
    age: validateNumber(form.age, "Age", 10, 60),
    systolicBP: validateNumber(form.systolicBP, "Systolic BP", 60, 200),
    diastolicBP: validateNumber(form.diastolicBP, "Diastolic BP", 40, 130),
    hemoglobin: validateNumber(form.hemoglobin, "Hemoglobin", 5, 20, true),
    bmi: validateNumber(form.bmi, "BMI", 10, 50, true),
    diabetes: form.diabetes === "" ? "Diabetes status is required." : void 0,
    parity: validateNumber(form.parity, "Parity", 0, 10),
    prevCSection: form.prevCSection === "" ? "Previous C-Section is required." : void 0,
    ancVisits: validateNumber(form.ancVisits, "ANC Visits", 0, 20)
  };
}
function formToInput(form) {
  const month = form.pregnancyMonth ? Number.parseInt(form.pregnancyMonth, 10) : void 0;
  return {
    patientName: form.patientName.trim() || void 0,
    patientNotes: form.patientNotes.trim() || void 0,
    lmpDate: form.lmpDate || void 0,
    pregnancyMonth: month && !Number.isNaN(month) ? month : void 0,
    age: BigInt(Number.parseInt(form.age, 10)),
    systolicBP: BigInt(Number.parseInt(form.systolicBP, 10)),
    diastolicBP: BigInt(Number.parseInt(form.diastolicBP, 10)),
    hemoglobin: Number.parseFloat(form.hemoglobin),
    bmi: Number.parseFloat(form.bmi),
    diabetes: form.diabetes === "yes",
    parity: BigInt(Number.parseInt(form.parity, 10)),
    prevCSection: form.prevCSection === "yes",
    ancVisits: BigInt(Number.parseInt(form.ancVisits, 10))
  };
}
const REPORT_KEY = "pregnancy_ai_last_prediction";
function FieldError({ message }) {
  if (!message) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "p",
    {
      className: "text-xs text-destructive mt-1",
      "data-ocid": "predict.field_error",
      children: message
    }
  );
}
function TrimesterChip({
  result,
  pregnancyMonth
}) {
  const weeks = Number(result.gestationalAgeWeeks);
  const lmpTrimester = result.trimester;
  const trimester = lmpTrimester || (pregnancyMonth ? trimesterFromMonth(pregnancyMonth) : "");
  if (!trimester && !weeks) return null;
  const monthLabel = pregnancyMonth ? `Month ${pregnancyMonth}` : weeks > 0 ? `Week ${weeks}` : null;
  const chipColors = trimester === "1st Trimester" ? "bg-secondary/15 text-secondary-foreground border-secondary/30" : trimester === "2nd Trimester" ? "bg-primary/15 text-primary border-primary/30" : "bg-accent/15 text-accent border-accent/30";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `inline-flex items-center gap-2 border rounded-full px-4 py-1.5 text-sm font-medium ${chipColors}`,
      "data-ocid": "predict.trimester_chip",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Baby, { size: 14 }),
        trimester,
        monthLabel ? ` — ${monthLabel}` : ""
      ]
    }
  );
}
function RecommendationsPanel({
  input,
  isHighRisk
}) {
  const factors = getHighRiskFactors(input);
  if (!isHighRisk && factors.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Card,
      {
        className: "mt-6 border-accent/40 overflow-hidden",
        "data-ocid": "predict.recommendations_panel",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 w-full bg-accent" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "pb-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2 text-accent", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5" }),
              "All Clear — Wellness Recommendations"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "No high-risk factors detected. Here are general tips to maintain a healthy pregnancy." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2", "data-ocid": "predict.wellness_tips_list", children: [
            "Continue taking folic acid, iron, and calcium supplements as prescribed.",
            "Attend all scheduled antenatal visits — at least 8 over the course of your pregnancy.",
            "Maintain a balanced diet rich in leafy greens, legumes, dairy, and lean protein.",
            "Stay active with 30 minutes of light exercise (walking, yoga) most days.",
            "Monitor fetal movements daily from week 22 onwards — 10 kicks in 2 hours is reassuring.",
            "Avoid alcohol, tobacco, and over-the-counter medications without medical advice."
          ].map((tip, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "li",
            {
              className: "flex items-start gap-2.5 bg-accent/5 border border-accent/20 rounded-lg px-3 py-2 text-sm text-foreground",
              "data-ocid": `predict.wellness_tip.${idx + 1}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-accent shrink-0 mt-0.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: tip })
              ]
            },
            tip
          )) }) })
        ]
      }
    );
  }
  if (factors.length === 0) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Card,
    {
      className: "mt-6 border-orange-400/50 overflow-hidden",
      "data-ocid": "predict.recommendations_panel",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 w-full bg-orange-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Activity, { className: "w-4 h-4 text-orange-600" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold text-orange-700", children: [
              "Action Required — ",
              factors.length,
              " High-Risk Factor",
              factors.length > 1 ? "s" : "",
              " Detected"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: "Targeted recommendations for each flagged factor below" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Badge,
            {
              variant: "outline",
              className: "ml-auto border-orange-300 text-orange-700 bg-orange-50 font-semibold shrink-0",
              children: [
                factors.length,
                " factor",
                factors.length > 1 ? "s" : ""
              ]
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
          factors.map((factor, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "rounded-xl border border-orange-200 bg-orange-50/60 overflow-hidden",
              "data-ocid": `predict.risk_factor.${idx + 1}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 px-4 py-3 border-b border-orange-200/60 bg-orange-100/40", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-orange-600 shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-semibold text-orange-800 truncate", children: factor.label })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Badge,
                    {
                      variant: "outline",
                      className: "text-xs border-orange-300 text-orange-700 bg-orange-50 shrink-0 font-mono",
                      children: factor.value
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 py-3 space-y-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground leading-relaxed italic border-l-2 border-orange-300 pl-3", children: factor.why }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-1.5", children: factor.tips.map((tip) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "li",
                    {
                      className: "flex items-start gap-2 text-sm text-foreground",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 mt-1.5" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "leading-relaxed", children: tip })
                      ]
                    },
                    tip
                  )) })
                ] })
              ]
            },
            factor.id
          )),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground text-center pt-1 border-t border-border", children: "These recommendations are AI-generated and do not replace advice from a qualified healthcare professional." })
        ] })
      ]
    }
  );
}
function ResultCard({
  result,
  patientName,
  record,
  pregnancyMonth,
  input,
  onDownload
}) {
  const isHighRisk = result.riskCategory === "High Risk";
  const probabilityPct = Math.round(result.probability * 100);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Card,
      {
        className: "border-2 mt-8 overflow-hidden",
        style: isHighRisk ? { borderColor: "oklch(var(--destructive))" } : { borderColor: "oklch(var(--accent))" },
        "data-ocid": "predict.result_card",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: `h-2 w-full ${isHighRisk ? "bg-destructive" : "bg-accent"}`
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "pt-6 pb-8", children: [
            patientName && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(User, { size: 14, className: "text-primary" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-semibold text-primary", children: patientName })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TrimesterChip, { result, pregnancyMonth }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-3 text-center mb-6", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                isHighRisk ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                  TriangleAlert,
                  {
                    className: "h-8 w-8 text-destructive",
                    "aria-hidden": "true"
                  }
                ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                  CircleCheck,
                  {
                    className: "h-8 w-8 text-accent",
                    "aria-hidden": "true"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Badge,
                  {
                    variant: isHighRisk ? "destructive" : "default",
                    className: `text-xl px-6 py-2 font-semibold rounded-full ${!isHighRisk ? "bg-accent text-accent-foreground" : ""}`,
                    "data-ocid": "predict.risk_badge",
                    children: result.riskCategory
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: `text-6xl font-display font-bold ${isHighRisk ? "text-destructive" : "text-accent"}`,
                    "data-ocid": "predict.probability_display",
                    children: [
                      probabilityPct,
                      "%"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Confidence score" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-muted/40 rounded-xl p-4 mb-6", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-foreground mb-1", children: "Clinical Interpretation" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "p",
                {
                  className: "text-sm text-muted-foreground leading-relaxed",
                  "data-ocid": "predict.interpretation_text",
                  children: result.interpretation
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col sm:flex-row gap-3 justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Button,
              {
                variant: "outline",
                onClick: onDownload,
                disabled: !record,
                className: "gap-2",
                "data-ocid": "predict.download_report_button",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "h-4 w-4" }),
                  "Download Report"
                ]
              }
            ) }),
            !record && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground text-center mt-3", children: "Saving to history…" })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(RecommendationsPanel, { input, isHighRisk })
  ] });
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
  onBlur
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor: id, className: "text-sm font-medium", children: [
      label,
      unit && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground font-normal ml-1", children: [
        "(",
        unit,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Input,
      {
        id,
        type: "number",
        min,
        max,
        step,
        value,
        placeholder: placeholder ?? `${min}–${max}`,
        onChange: (e) => onChange(e.target.value),
        onBlur,
        className: error ? "border-destructive focus-visible:ring-destructive" : "",
        "data-ocid": ocid
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(FieldError, { message: error })
  ] });
}
function YesNoField({
  id,
  label,
  value,
  error,
  ocid,
  onChange
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: id, className: "text-sm font-medium", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value, onValueChange: onChange, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        SelectTrigger,
        {
          id,
          className: error ? "border-destructive" : "",
          "data-ocid": ocid,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select…" })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "no", children: "No" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "yes", children: "Yes" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(FieldError, { message: error })
  ] });
}
function PredictPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const { actor } = useActor(createActor);
  const [form, setForm] = reactExports.useState({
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
    ancVisits: ""
  });
  const [touched, setTouched] = reactExports.useState({});
  const [errors, setErrors] = reactExports.useState({});
  const [isSubmitting, setIsSubmitting] = reactExports.useState(false);
  const [submitError, setSubmitError] = reactExports.useState(null);
  const [predictionResult, setPredictionResult] = reactExports.useState(null);
  const [predictionInput, setPredictionInput] = reactExports.useState(
    null
  );
  const [savedRecord, setSavedRecord] = reactExports.useState(null);
  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      const updated = { ...form, [field]: value };
      const freshErrors = validateForm(updated);
      setErrors((prev) => ({
        ...prev,
        [field]: freshErrors[field]
      }));
    }
  }
  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const freshErrors = validateForm(form);
    setErrors((prev) => ({
      ...prev,
      [field]: freshErrors[field]
    }));
  }
  async function handleSubmit(e) {
    e.preventDefault();
    const allTouched = {};
    for (const k of Object.keys(form)) {
      allTouched[k] = true;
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
      const localRecord = { input, result, timestamp: Date.now() };
      localStorage.setItem(REPORT_KEY, JSON.stringify(localRecord));
      if (token) {
        savePrediction(actor, token, input).then((record) => {
          setSavedRecord(record);
          localStorage.setItem(REPORT_KEY, JSON.stringify(record));
        }).catch((err) => {
          console.warn("Failed to save prediction to backend history:", err);
          setSavedRecord({ input, result, id: "", userId: "" });
        });
      } else {
        setSavedRecord({ input, result, id: "", userId: "" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Prediction failed. Please try again.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }
  function handleDownloadReport() {
    if (savedRecord) {
      localStorage.setItem(REPORT_KEY, JSON.stringify(savedRecord));
    }
    navigate({ to: "/report" });
  }
  const gestWeeks = calcGestationalWeeks(form.lmpDate);
  const gestLabel = gestationalLabel(gestWeeks);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Layout, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-3xl mx-auto px-4 py-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-3 mb-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => navigate({ to: "/dashboard" }),
        className: "gap-1 text-muted-foreground",
        "data-ocid": "predict.back_to_dashboard_button",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-4 w-4" }),
          "Dashboard"
        ]
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "h-5 w-5 text-primary" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-semibold text-foreground", children: "New Risk Assessment" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mb-8", children: "Enter patient details and antenatal care data to classify pregnancy risk using our AI model." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "elevation-card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, noValidate: true, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "px-6 pt-6 pb-5 border-b border-border/60",
          style: {
            background: "linear-gradient(135deg, oklch(0.97 0.03 15 / 0.4), oklch(0.97 0.02 40 / 0.3))"
          },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "p-0 mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold text-foreground flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(User, { size: 16, className: "text-primary" }),
                "Patient Information"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "Basic patient details for the report" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1 sm:col-span-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Label,
                  {
                    htmlFor: "patientName",
                    className: "text-sm font-medium",
                    children: [
                      "Patient Name ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-destructive", children: "*" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Input,
                  {
                    id: "patientName",
                    "data-ocid": "predict.patient_name_input",
                    type: "text",
                    placeholder: "e.g. Priya Sharma",
                    value: form.patientName,
                    onChange: (e) => setField("patientName", e.target.value),
                    onBlur: () => handleBlur("patientName"),
                    className: touched.patientName && errors.patientName ? "border-destructive focus-visible:ring-destructive" : ""
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  FieldError,
                  {
                    message: touched.patientName ? errors.patientName : void 0
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "lmpDate", className: "text-sm font-medium", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { size: 13, className: "text-primary/70" }),
                  "Last Menstrual Period (LMP)",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground font-normal text-xs", children: "(optional)" })
                ] }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Input,
                  {
                    id: "lmpDate",
                    "data-ocid": "predict.lmp_date_input",
                    type: "date",
                    value: form.lmpDate,
                    max: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
                    onChange: (e) => setField("lmpDate", e.target.value)
                  }
                ),
                gestLabel && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 mt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Baby, { size: 12, className: "text-primary shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-primary font-medium", children: [
                    "Gestational Age: ",
                    gestLabel
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Label,
                  {
                    htmlFor: "pregnancyMonth",
                    className: "text-sm font-medium",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Baby, { size: 13, className: "text-primary/70" }),
                      "Pregnancy Month",
                      " ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground font-normal text-xs", children: "(optional)" })
                    ] })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Select,
                  {
                    value: form.pregnancyMonth,
                    onValueChange: (v) => setField("pregnancyMonth", v),
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        SelectTrigger,
                        {
                          id: "pregnancyMonth",
                          "data-ocid": "predict.pregnancy_month_select",
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select month…" })
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(m), children: [
                        "Month ",
                        m,
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-2 text-muted-foreground text-xs", children: m <= 3 ? "(1st Trimester)" : m <= 6 ? "(2nd Trimester)" : "(3rd Trimester)" })
                      ] }, m)) })
                    ]
                  }
                ),
                form.pregnancyMonth && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 mt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Baby, { size: 12, className: "text-primary shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-primary font-medium", children: trimesterFromMonth(
                    Number.parseInt(form.pregnancyMonth, 10)
                  ) })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1 sm:col-span-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Label,
                  {
                    htmlFor: "patientNotes",
                    className: "text-sm font-medium",
                    children: [
                      "Additional Notes",
                      " ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground font-normal text-xs", children: "(optional)" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Textarea,
                  {
                    id: "patientNotes",
                    "data-ocid": "predict.notes_textarea",
                    placeholder: "e.g. Twin pregnancy, referred from rural clinic",
                    value: form.patientNotes,
                    onChange: (e) => setField("patientNotes", e.target.value),
                    className: "resize-none h-[70px] min-h-[70px] py-2 text-sm",
                    rows: 2
                  }
                )
              ] })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-6 pt-5 pb-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-4 h-0.5 bg-primary/40 inline-block rounded-full" }),
          "Clinical Parameters"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-primary/70 uppercase tracking-wider mb-3", children: "Demographics" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            NumberField,
            {
              id: "age",
              label: "Age",
              unit: "years",
              value: form.age,
              min: 10,
              max: 60,
              placeholder: "e.g. 28",
              error: touched.age ? errors.age : void 0,
              ocid: "predict.age_input",
              onChange: (v) => setField("age", v),
              onBlur: () => handleBlur("age")
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            NumberField,
            {
              id: "parity",
              label: "Parity",
              unit: "previous births",
              value: form.parity,
              min: 0,
              max: 10,
              placeholder: "e.g. 2",
              error: touched.parity ? errors.parity : void 0,
              ocid: "predict.parity_input",
              onChange: (v) => setField("parity", v),
              onBlur: () => handleBlur("parity")
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-primary/70 uppercase tracking-wider mb-3", children: "Vital Signs" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            NumberField,
            {
              id: "systolicBP",
              label: "Systolic Blood Pressure",
              unit: "mmHg",
              value: form.systolicBP,
              min: 60,
              max: 200,
              placeholder: "e.g. 120",
              error: touched.systolicBP ? errors.systolicBP : void 0,
              ocid: "predict.systolic_bp_input",
              onChange: (v) => setField("systolicBP", v),
              onBlur: () => handleBlur("systolicBP")
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            NumberField,
            {
              id: "diastolicBP",
              label: "Diastolic Blood Pressure",
              unit: "mmHg",
              value: form.diastolicBP,
              min: 40,
              max: 130,
              placeholder: "e.g. 80",
              error: touched.diastolicBP ? errors.diastolicBP : void 0,
              ocid: "predict.diastolic_bp_input",
              onChange: (v) => setField("diastolicBP", v),
              onBlur: () => handleBlur("diastolicBP")
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            NumberField,
            {
              id: "hemoglobin",
              label: "Hemoglobin",
              unit: "g/dL",
              value: form.hemoglobin,
              min: 5,
              max: 20,
              step: "0.1",
              placeholder: "e.g. 11.5",
              error: touched.hemoglobin ? errors.hemoglobin : void 0,
              ocid: "predict.hemoglobin_input",
              onChange: (v) => setField("hemoglobin", v),
              onBlur: () => handleBlur("hemoglobin")
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            NumberField,
            {
              id: "bmi",
              label: "BMI",
              unit: "kg/m²",
              value: form.bmi,
              min: 10,
              max: 50,
              step: "0.1",
              placeholder: "e.g. 24.5",
              error: touched.bmi ? errors.bmi : void 0,
              ocid: "predict.bmi_input",
              onChange: (v) => setField("bmi", v),
              onBlur: () => handleBlur("bmi")
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-primary/70 uppercase tracking-wider mb-3", children: "Medical History" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            YesNoField,
            {
              id: "diabetes",
              label: "Diabetes",
              value: form.diabetes,
              error: touched.diabetes ? errors.diabetes : void 0,
              ocid: "predict.diabetes_select",
              onChange: (v) => {
                setField("diabetes", v);
                setTouched((p) => ({ ...p, diabetes: true }));
              }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            YesNoField,
            {
              id: "prevCSection",
              label: "Previous C-Section",
              value: form.prevCSection,
              error: touched.prevCSection ? errors.prevCSection : void 0,
              ocid: "predict.prev_csection_select",
              onChange: (v) => {
                setField("prevCSection", v);
                setTouched((p) => ({ ...p, prevCSection: true }));
              }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            NumberField,
            {
              id: "ancVisits",
              label: "ANC Visits",
              unit: "total visits",
              value: form.ancVisits,
              min: 0,
              max: 20,
              placeholder: "e.g. 4",
              error: touched.ancVisits ? errors.ancVisits : void 0,
              ocid: "predict.anc_visits_input",
              onChange: (v) => setField("ancVisits", v),
              onBlur: () => handleBlur("ancVisits")
            }
          )
        ] }),
        submitError && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-xl px-4 py-3 mb-4",
            "data-ocid": "predict.error_state",
            children: submitError
          }
        ),
        !token && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground bg-muted/40 border border-border rounded-lg px-3 py-2 mb-4", children: "ⓘ You are not signed in. Results will be saved locally on this device only. Sign in to save your history permanently." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            type: "submit",
            disabled: isSubmitting,
            className: "w-full gap-2 transition-smooth font-semibold py-5 rounded-xl",
            "data-ocid": "predict.submit_button",
            children: isSubmitting ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
              "Analysing…"
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "h-4 w-4" }),
              "Run Prediction"
            ] })
          }
        )
      ] })
    ] }) }) }),
    isSubmitting && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 space-y-3", "data-ocid": "predict.loading_state", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-6 w-40" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-24 w-full" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-72" })
    ] }),
    predictionResult && predictionInput && !isSubmitting && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ResultCard,
      {
        result: predictionResult,
        patientName: form.patientName,
        record: savedRecord,
        pregnancyMonth: form.pregnancyMonth ? Number.parseInt(form.pregnancyMonth, 10) : void 0,
        input: predictionInput,
        onDownload: handleDownloadReport
      }
    )
  ] }) });
}
const PredictPage$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: PredictPage,
  getHighRiskFactors
}, Symbol.toStringTag, { value: "Module" }));
export {
  ArrowLeft as A,
  PredictPage$1 as P,
  TriangleAlert as T,
  getHighRiskFactors as g
};

import { c as createLucideIcon, a as useNavigate, r as reactExports, j as jsxRuntimeExports, B as Button, I as Info, k as Baby, C as CircleCheck } from "./index-D9WhgZj-.js";
import { B as Badge } from "./badge-CgqjA27Y.js";
import { C as Card, c as CardTitle, a as CardContent, b as CardHeader } from "./card-CFNp0gM9.js";
import { S as Separator } from "./separator-Cm3q8LqL.js";
import { E } from "./jspdf.es.min-BeImiDo0.js";
import { L as Layout, U as User, C as ClipboardList } from "./Layout-DuElQiMZ.js";
import { A as ArrowLeft, T as TriangleAlert, g as getHighRiskFactors } from "./PredictPage-CY0Z94FA.js";
import { F as FileText } from "./file-text-B9A4v2O9.js";
import { D as Download } from "./loader-circle-cYExl50q.js";
import { A as Activity } from "./activity-DdWJMzLV.js";
import "./select-C7aeikEn.js";
import "./index-Cq35bVFP.js";
import "./Combination-B36Scmyl.js";
import "./chevron-down-CWIDcLBU.js";
import "./chevron-up-3LNxWtAZ.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$4 = [
  [
    "path",
    {
      d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
      key: "c3ymky"
    }
  ]
];
const Heart = createLucideIcon("heart", __iconNode$4);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  [
    "path",
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
      key: "1gvzjb"
    }
  ],
  ["path", { d: "M9 18h6", key: "x1upvd" }],
  ["path", { d: "M10 22h4", key: "ceow96" }]
];
const Lightbulb = createLucideIcon("lightbulb", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  [
    "path",
    {
      d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",
      key: "143wyd"
    }
  ],
  ["path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6", key: "1itne7" }],
  ["rect", { x: "6", y: "14", width: "12", height: "8", rx: "1", key: "1ue0tg" }]
];
const Printer = createLucideIcon("printer", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ]
];
const Shield = createLucideIcon("shield", __iconNode$1);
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
      d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
      key: "4pj2yx"
    }
  ],
  ["path", { d: "M20 3v4", key: "1olli1" }],
  ["path", { d: "M22 5h-4", key: "1gvqau" }],
  ["path", { d: "M4 17v2", key: "vumght" }],
  ["path", { d: "M5 18H3", key: "zchphs" }]
];
const Sparkles = createLucideIcon("sparkles", __iconNode);
const STORAGE_KEY = "pregnancy_ai_last_prediction";
const APP_NAME = "PregnancyRisk AI — Maternal Health Platform";
function resolvePregnancyMonth(prediction) {
  if (prediction.input.pregnancyMonth) {
    const m = prediction.input.pregnancyMonth;
    if (m >= 1 && m <= 9) return m;
  }
  const weeks = Number(prediction.result.gestationalAgeWeeks ?? 0);
  if (weeks > 0) {
    return Math.min(9, Math.max(1, Math.round(weeks / 4.33)));
  }
  return null;
}
function trimesterFromMonth(month) {
  if (month <= 3) return "1st Trimester";
  if (month <= 6) return "2nd Trimester";
  return "3rd Trimester";
}
const CLINICAL_FIELDS = [
  {
    key: "age",
    label: "Maternal Age",
    unit: "years",
    format: (v) => String(v)
  },
  {
    key: "systolicBP",
    label: "Systolic Blood Pressure",
    unit: "mmHg",
    format: (v) => String(v)
  },
  {
    key: "diastolicBP",
    label: "Diastolic Blood Pressure",
    unit: "mmHg",
    format: (v) => String(v)
  },
  {
    key: "hemoglobin",
    label: "Haemoglobin Level",
    unit: "g/dL",
    format: (v) => Number(v).toFixed(1)
  },
  {
    key: "bmi",
    label: "Body Mass Index (BMI)",
    unit: "kg/m²",
    format: (v) => Number(v).toFixed(1)
  },
  {
    key: "diabetes",
    label: "Gestational Diabetes",
    unit: "",
    format: (v) => v ? "Yes" : "No"
  },
  {
    key: "parity",
    label: "Parity (Previous Births)",
    unit: "",
    format: (v) => String(v)
  },
  {
    key: "prevCSection",
    label: "Previous C-Section",
    unit: "",
    format: (v) => v ? "Yes" : "No"
  },
  {
    key: "ancVisits",
    label: "ANC Visits Completed",
    unit: "",
    format: (v) => String(v)
  }
];
const MONTH_CHECKLISTS = [
  {
    months: "Months 1–3",
    trimester: "1st Trimester",
    screening: [
      "Confirm pregnancy — blood hCG test",
      "Complete blood count (CBC) & blood group",
      "Urine routine & culture",
      "First-trimester ultrasound (NT scan, 11–13 weeks)",
      "TORCH screen, thyroid function (TSH)"
    ],
    diet: "Folic acid 5 mg/day, iron-rich foods (spinach, lentils), small frequent meals to manage nausea. Avoid raw meat, unpasteurised dairy, alcohol.",
    activity: "Light walking 20–30 min daily; avoid heavy lifting and contact sports.",
    warningSigns: [
      "Heavy vaginal bleeding",
      "Severe abdominal cramping",
      "High fever > 38°C",
      "Fainting or severe dizziness"
    ]
  },
  {
    months: "Months 4–6",
    trimester: "2nd Trimester",
    screening: [
      "Anomaly scan (Level II ultrasound, 18–20 weeks)",
      "Glucose Challenge Test (GCT) at 24–28 weeks",
      "Double / Triple marker test (if not done)",
      "Haemoglobin and iron levels check",
      "Blood pressure monitoring every 2–4 weeks"
    ],
    diet: "Increase calcium (dairy, ragi), omega-3 (fish, walnuts), vitamin D. Target 300 extra kcal/day. Stay well hydrated.",
    activity: "Prenatal yoga, swimming, or walking 30 min most days. Avoid lying flat on back after 20 weeks.",
    warningSigns: [
      "Decreased or absent fetal movements after 22 weeks",
      "Sudden swelling of face/hands",
      "Persistent headache or visual changes",
      "Burning urination — possible UTI"
    ]
  },
  {
    months: "Months 7–9",
    trimester: "3rd Trimester",
    screening: [
      "Growth scan & Doppler at 32–34 weeks",
      "Group B Streptococcus (GBS) swab at 35–37 weeks",
      "Non-stress test (NST) if high-risk",
      "Haemoglobin check — correct anaemia before delivery",
      "Birth-plan discussion with obstetrician"
    ],
    diet: "Iron & calcium supplementation, small meals to ease heartburn. Fibre-rich foods to prevent constipation. Limit sodium to reduce oedema.",
    activity: "Gentle stretching, pelvic floor exercises, short walks. Rest between activities; monitor for Braxton-Hicks.",
    warningSigns: [
      "Regular painful contractions before 37 weeks",
      "Watery vaginal discharge (possible rupture of membranes)",
      "No fetal movement for > 12 hours",
      "Sudden severe swelling, headache, or visual disturbance (pre-eclampsia signs)"
    ]
  }
];
function getTrimesterChecklist(trimester, weeks) {
  if (trimester === "1st Trimester" || weeks <= 13) return MONTH_CHECKLISTS[0];
  if (trimester === "2nd Trimester" || weeks <= 26) return MONTH_CHECKLISTS[1];
  return MONTH_CHECKLISTS[2];
}
function getQuickSuggestions(trimester, isHighRisk) {
  const tips = [];
  if (trimester === "1st Trimester") {
    tips.push({
      text: "Start prenatal vitamins with folic acid and iron daily — this protects your baby's developing brain and spine."
    });
    tips.push({
      text: "Avoid alcohol, smoking, and raw or undercooked foods throughout your pregnancy."
    });
    tips.push({
      text: "Schedule your first ultrasound scan and confirm your due date with your doctor."
    });
    tips.push({
      text: "Stay well-hydrated — drink at least 8–10 glasses of water every day."
    });
    tips.push({
      text: "Rest well and listen to your body — fatigue is normal in early pregnancy."
    });
  } else if (trimester === "2nd Trimester") {
    tips.push({
      text: "Continue iron and calcium supplements — your baby's bones and blood supply are developing fast."
    });
    tips.push({
      text: "Monitor fetal movements daily — 10 kicks in 2 hours is a healthy sign from week 22 onwards."
    });
    tips.push({
      text: "Attend your anomaly scan (18–20 weeks) — this checks all organs and confirms healthy development."
    });
    tips.push({
      text: "Gentle exercise like walking, swimming, or prenatal yoga is safe and beneficial right now."
    });
    tips.push({
      text: "Begin discussing your birth plan and preferred delivery options with your obstetrician."
    });
  } else {
    tips.push({
      text: "Prepare your hospital bag with essentials — have it ready by week 36."
    });
    tips.push({
      text: "Monitor baby's kicks daily — any significant decrease should be reported immediately."
    });
    tips.push({
      text: "Watch for warning signs: sudden swelling, severe headache, blurred vision, or regular contractions before 37 weeks."
    });
    tips.push({
      text: "Attend weekly check-ups and all scheduled growth scans — monitoring is essential near term."
    });
    tips.push({
      text: "Arrange your support network for labour and the postpartum period."
    });
  }
  if (isHighRisk) {
    tips.push({
      text: "HIGH RISK: Seek immediate specialist review — referral to a tertiary care centre is strongly advised.",
      isWarning: true
    });
  }
  return tips;
}
function getPersonalizedAdvice(trimester, isHighRisk, weeks) {
  const base = [];
  if (trimester === "1st Trimester" || weeks <= 13) {
    base.push(
      "Schedule your first antenatal visit within this week if not done yet."
    );
    base.push(
      "Take prescribed folic acid and iron supplements consistently every day."
    );
    base.push(
      "Avoid all over-the-counter medications without your doctor's guidance."
    );
  } else if (trimester === "2nd Trimester" || weeks <= 26) {
    base.push(
      "Attend your anomaly scan appointment at 18–20 weeks without delay."
    );
    base.push(
      "Begin monitoring fetal movements — record a kick count daily from week 22."
    );
    base.push(
      "Prepare a birth plan and discuss delivery options with your obstetrician."
    );
  } else {
    base.push("Pack a hospital bag with essentials by week 36.");
    base.push("Attend all NST appointments and growth scans as scheduled.");
    base.push(
      "Know the warning signs of labour and emergency contact numbers."
    );
  }
  if (isHighRisk) {
    base.push(
      "⚠️ HIGH RISK: Immediate referral to a specialist or tertiary care hospital is strongly recommended."
    );
    base.push(
      "Increase monitoring frequency — visit clinic at least once a week or as directed."
    );
    base.push("Ensure complete bed rest if advised; limit physical exertion.");
    base.push(
      "Prepare for possible hospitalisation — arrange support at home."
    );
  } else {
    base.push(
      "Continue current healthy habits — your indicators are reassuring."
    );
    base.push(
      "Maintain routine antenatal check-ups every 4 weeks until week 28, then every 2 weeks."
    );
    base.push(
      "Stress management: prenatal meditation, gentle yoga, and adequate 7–9 hours of sleep."
    );
  }
  return base;
}
function RiskBadge({ category }) {
  const isHigh = category === "High Risk";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      "data-ocid": "report.risk_badge",
      className: `inline-flex items-center gap-2 px-4 py-2 rounded-full text-base font-semibold
        ${isHigh ? "bg-destructive/15 text-destructive border border-destructive/30" : "bg-accent/15 text-accent border border-accent/30"}`,
      children: [
        isHigh ? /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-5 h-5", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5", "aria-hidden": "true" }),
        category
      ]
    }
  );
}
function DataRow({
  label,
  value,
  unit
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b border-border last:border-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2 pr-4 text-sm text-muted-foreground font-medium w-1/2", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "py-2 text-sm text-foreground font-semibold", children: [
      value,
      unit && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-1 text-muted-foreground font-normal text-xs", children: unit })
    ] })
  ] });
}
function TrimesterHeader({
  result,
  pregnancyMonth
}) {
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  const lmpTrimester = result.trimester ?? "";
  const displayTrimester = pregnancyMonth ? trimesterFromMonth(pregnancyMonth) : lmpTrimester;
  if (!displayTrimester && !weeks && !pregnancyMonth) return null;
  const monthLabel = pregnancyMonth ? `Month ${pregnancyMonth}` : weeks > 0 ? `approximately month ${Math.round(weeks / 4.33)}` : null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Card,
    {
      "data-ocid": "report.trimester_header_card",
      className: "border-primary/30 overflow-hidden",
      style: {
        background: "linear-gradient(135deg, oklch(0.97 0.04 15 / 0.5), oklch(0.96 0.03 40 / 0.4))"
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-5 pb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Baby, { className: "w-5 h-5 text-primary" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground uppercase tracking-wider font-medium mb-0.5", children: "Current Stage of Pregnancy" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-lg font-display font-bold text-primary", children: [
            displayTrimester,
            pregnancyMonth ? ` — Month ${pregnancyMonth} of Pregnancy` : weeks > 0 ? ` — Week ${weeks} of Pregnancy` : ""
          ] }),
          monthLabel && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground mt-0.5", children: [
            "You are in ",
            monthLabel,
            " of your pregnancy journey"
          ] })
        ] })
      ] }) })
    }
  );
}
function MonthChecklistSection({
  result,
  pregnancyMonth
}) {
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  const trimester = pregnancyMonth ? trimesterFromMonth(pregnancyMonth) : result.trimester ?? "";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { "data-ocid": "report.month_checklist_card", className: "elevation-card", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardList, { className: "w-4 h-4 text-primary" }),
        "This Month in Your Pregnancy"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: pregnancyMonth ? `Month ${pregnancyMonth} — ${trimester} care checklist` : "Trimester-specific care checklist" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-6", children: MONTH_CHECKLISTS.map((mc) => {
      const isActive = mc.trimester === trimester || (pregnancyMonth ? mc.months === "Months 1–3" && pregnancyMonth <= 3 || mc.months === "Months 4–6" && pregnancyMonth >= 4 && pregnancyMonth <= 6 || mc.months === "Months 7–9" && pregnancyMonth >= 7 : mc.months === "Months 1–3" && weeks <= 13 || mc.months === "Months 4–6" && weeks > 13 && weeks <= 26 || mc.months === "Months 7–9" && weeks > 26);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: `rounded-xl p-4 border transition-all ${isActive ? "border-primary/40 bg-primary/5 shadow-sm" : "border-border/50 bg-muted/20 opacity-70"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Badge,
                {
                  variant: "outline",
                  className: isActive ? "border-primary/40 text-primary bg-primary/10 font-semibold" : "border-border text-muted-foreground",
                  children: mc.months
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground font-medium", children: mc.trimester }),
              isActive && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-auto text-xs font-semibold text-primary bg-primary/10 border border-primary/20 rounded-full px-2 py-0.5", children: "Current" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-foreground uppercase tracking-wider mb-2", children: "🔬 Key Screenings" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-1", children: mc.screening.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "li",
                  {
                    className: "flex items-start gap-1.5 text-xs text-muted-foreground",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3 h-3 text-accent shrink-0 mt-0.5" }),
                      s
                    ]
                  },
                  s
                )) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-foreground uppercase tracking-wider mb-1", children: "🥗 Dietary Focus" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground leading-relaxed", children: mc.diet })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-foreground uppercase tracking-wider mb-1", children: "🏃 Activity Guidance" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground leading-relaxed", children: mc.activity })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-destructive uppercase tracking-wider mb-1", children: "⚠️ Warning Signs" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-0.5", children: mc.warningSigns.map((w) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "li",
                    {
                      className: "text-xs text-destructive/80 flex items-start gap-1.5",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-3 h-3 shrink-0 mt-0.5" }),
                        w
                      ]
                    },
                    w
                  )) })
                ] })
              ] })
            ] })
          ]
        },
        mc.months
      );
    }) })
  ] });
}
function PersonalizedAdviceSection({
  result,
  pregnancyMonth,
  notes
}) {
  const isHighRisk = result.riskCategory === "High Risk";
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  const trimester = pregnancyMonth ? trimesterFromMonth(pregnancyMonth) : result.trimester ?? "";
  const advicePoints = getPersonalizedAdvice(trimester, isHighRisk, weeks);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Card,
    {
      "data-ocid": "report.personalized_advice_card",
      className: `elevation-card border-l-4 ${isHighRisk ? "border-l-destructive" : "border-l-accent"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Lightbulb,
              {
                className: `w-4 h-4 ${isHighRisk ? "text-destructive" : "text-accent"}`
              }
            ),
            "Personalised Advice"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Recommendations based on trimester, risk level, and clinical notes" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2.5", children: advicePoints.map((point) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "li",
            {
              className: `flex items-start gap-2.5 rounded-lg px-3 py-2 text-sm ${point.startsWith("⚠️") ? "bg-destructive/8 border border-destructive/20 text-destructive" : "bg-muted/30 text-foreground"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 mt-0.5", children: point.startsWith("⚠️") ? /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-destructive" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-accent" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "leading-relaxed", children: point.replace("⚠️ ", "") })
              ]
            },
            point
          )) }),
          notes && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Separator, {}),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "bg-secondary/10 border border-secondary/30 rounded-xl px-4 py-3",
                "data-ocid": "report.patient_notes_section",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-foreground uppercase tracking-wider mb-1.5", children: "📝 Clinical Notes (from assessment)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground italic leading-relaxed", children: notes })
                ]
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function PregnancySuggestionsSection({
  result,
  pregnancyMonth
}) {
  const isHighRisk = result.riskCategory === "High Risk";
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  if (!pregnancyMonth && !weeks && !result.trimester) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      Card,
      {
        "data-ocid": "report.suggestions_card",
        className: "elevation-card border-primary/20",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "pt-5 pb-5 flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5 text-primary" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Provide the pregnancy month for personalised suggestions tailored to your stage of pregnancy." })
        ] })
      }
    );
  }
  const trimester = pregnancyMonth ? trimesterFromMonth(pregnancyMonth) : result.trimester ?? (weeks <= 13 ? "1st Trimester" : weeks <= 26 ? "2nd Trimester" : "3rd Trimester");
  const suggestions = getQuickSuggestions(trimester, isHighRisk);
  const trimesterColors = {
    "1st Trimester": "bg-accent/10 border-accent/30",
    "2nd Trimester": "bg-secondary/10 border-secondary/30",
    "3rd Trimester": "bg-primary/10 border-primary/30"
  };
  const headerColors = {
    "1st Trimester": "text-accent",
    "2nd Trimester": "text-secondary",
    "3rd Trimester": "text-primary"
  };
  const cardBorder = trimesterColors[trimester] ?? "bg-primary/10 border-primary/30";
  const headerColor = headerColors[trimester] ?? "text-primary";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Card,
    {
      "data-ocid": "report.suggestions_card",
      className: `elevation-card border ${cardBorder}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: `w-4 h-4 ${headerColor}` }),
            "Pregnancy Suggestions",
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Badge,
              {
                variant: "outline",
                className: `ml-auto text-xs ${cardBorder} ${headerColor} font-semibold`,
                children: [
                  trimester,
                  pregnancyMonth ? ` · Month ${pregnancyMonth}` : ""
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Friendly, practical tips tailored to where you are in your pregnancy journey right now" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-3", children: suggestions.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "li",
          {
            "data-ocid": `report.suggestion.item.${suggestions.indexOf(s) + 1}`,
            className: `flex items-start gap-3 rounded-xl px-4 py-3 text-sm leading-relaxed ${s.isWarning ? "bg-destructive/8 border border-destructive/20 text-destructive font-medium" : "bg-card border border-border text-foreground"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 mt-0.5", children: s.isWarning ? /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-destructive" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "w-4 h-4 text-primary" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: s.text })
            ]
          },
          s.text
        )) }) })
      ]
    }
  );
}
function ActionPlanSection({ input }) {
  const factors = getHighRiskFactors(input);
  const isHighRisk = factors.length > 0;
  if (!isHighRisk) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Card,
      {
        "data-ocid": "report.action_plan_card",
        className: "elevation-card border-accent/40 overflow-hidden",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 w-full bg-accent" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2 text-accent", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4" }),
              "Your Action Plan — All Clear"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "No high-risk clinical factors detected. Maintain these healthy habits throughout your pregnancy." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2", children: [
            "Take folic acid 5 mg, iron, and calcium supplements every day without a break.",
            "Complete a minimum of 8 antenatal visits — schedule any overdue appointments this week.",
            "Eat a balanced diet with iron-rich greens, dairy for calcium, and lean protein.",
            "Walk for 30 minutes or do prenatal yoga most days of the week.",
            "Track fetal movements daily from week 22 — report any sudden decrease immediately.",
            "Avoid alcohol, raw seafood, unpasteurised dairy, and all non-prescribed medications."
          ].map((tip, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "li",
            {
              className: "flex items-start gap-2.5 bg-accent/5 border border-accent/20 rounded-lg px-3 py-2.5 text-sm text-foreground",
              "data-ocid": `report.action_plan.tip.${idx + 1}`,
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
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Card,
    {
      "data-ocid": "report.action_plan_card",
      className: "elevation-card border-orange-400/50 overflow-hidden",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 w-full bg-orange-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Activity, { className: "w-4 h-4 text-orange-600" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold text-orange-700", children: [
              "Your Action Plan — ",
              factors.length,
              " High-Risk Factor",
              factors.length > 1 ? "s" : ""
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: "Specific steps to reduce risk for each flagged clinical factor" })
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
              "data-ocid": `report.action_plan.factor.${idx + 1}`,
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
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground text-center pt-1 border-t border-border", children: "This action plan is AI-generated and does not replace clinical judgment. Always follow your obstetrician's advice." })
        ] })
      ]
    }
  );
}
function downloadPDF(prediction, reportDate, pregnancyMonthParam) {
  const { input, result } = prediction;
  const isHigh = result.riskCategory === "High Risk";
  const weeks = Number(result.gestationalAgeWeeks ?? 0);
  const displayMonth = pregnancyMonthParam ?? (weeks > 0 ? Math.round(weeks / 4.33) : null);
  const trimester = pregnancyMonthParam ? trimesterFromMonth(pregnancyMonthParam) : result.trimester ?? "";
  const doc = new E({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentW = pageW - margin * 2;
  let y = margin;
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
  if (trimester || weeks > 0 || displayMonth) {
    doc.setFillColor(255, 240, 248);
    doc.setDrawColor(210, 100, 120);
    doc.roundedRect(margin, y, contentW, 16, 3, 3, "FD");
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(180, 60, 90);
    const trimesterLabel = trimester || (displayMonth ? trimesterFromMonth(displayMonth) : "");
    doc.text(
      `${trimesterLabel}${pregnancyMonthParam ? ` — Month ${pregnancyMonthParam} of Pregnancy` : weeks > 0 ? ` — Week ${weeks} of Pregnancy` : ""}`,
      margin + 5,
      y + 7
    );
    if (displayMonth) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 80, 100);
      doc.text(
        pregnancyMonthParam ? `You are in Month ${pregnancyMonthParam} of your pregnancy journey` : `Approximately month ${displayMonth} of pregnancy`,
        margin + 5,
        y + 13
      );
    }
    y += 22;
  }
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
    y + 17
  );
  y += 30;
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
  const checklistTrimester = pregnancyMonthParam ? trimesterFromMonth(pregnancyMonthParam) : trimester;
  const checklist = getTrimesterChecklist(checklistTrimester, weeks);
  const monthDisplayStr = pregnancyMonthParam ? `Month ${pregnancyMonthParam} — ${checklistTrimester}` : `${checklist.months} — ${checklist.trimester}`;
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
  if (checklistTrimester) {
    const suggestions = getQuickSuggestions(checklistTrimester, isHigh);
    const suggestionLabel = `QUICK SUGGESTIONS — ${checklistTrimester.toUpperCase()}${pregnancyMonthParam ? ` (MONTH ${pregnancyMonthParam})` : ""}`;
    const allSuggestionLines = suggestions.map(
      (s) => doc.splitTextToSize(`• ${s.text}`, contentW - 16)
    );
    const totalSuggestionLines = allSuggestionLines.reduce(
      (acc, l) => acc + l.length,
      0
    );
    const boxH = 14 + totalSuggestionLines * 5 + suggestions.length * 2 + 8;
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
  const actionFactors = getHighRiskFactors(input);
  const pageH = doc.internal.pageSize.getHeight();
  if (actionFactors.length === 0) {
    const wellnessTips = [
      "Take folic acid, iron, and calcium supplements every day without a break.",
      "Complete a minimum of 8 antenatal visits — schedule any overdue appointments now.",
      "Eat a balanced diet with iron-rich greens, dairy, and lean protein daily.",
      "Walk 30 minutes or do prenatal yoga most days.",
      "Track fetal movements daily from week 22 onwards.",
      "Avoid alcohol, raw seafood, and all non-prescribed medications."
    ];
    const wellnessLines = wellnessTips.map(
      (t) => doc.splitTextToSize(`• ${t}`, contentW - 16)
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
      y + 10
    );
    y += 20;
    for (const factor of actionFactors) {
      const whyLines = doc.splitTextToSize(factor.why, contentW - 12);
      const tipLinesArr = factor.tips.map(
        (t) => doc.splitTextToSize(`  • ${t}`, contentW - 16)
      );
      const totalTipLines = tipLinesArr.reduce((a, l) => a + l.length, 0);
      const blockH = 12 + whyLines.length * 5 + 4 + totalTipLines * 5 + factor.tips.length * 2 + 8;
      if (y + blockH > pageH - 25) {
        doc.addPage();
        y = margin;
      }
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
      doc.setFontSize(8.5);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(100, 60, 20);
      doc.text(whyLines, margin + 6, y);
      y += whyLines.length * 5 + 4;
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
  const guideText = "IMPORTANT: This AI-generated report is a clinical decision support tool. It is not a substitute for professional medical diagnosis or qualified healthcare advice. Always consult a registered medical practitioner, obstetrician, or gynaecologist before making clinical decisions.";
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
  doc.setDrawColor(210, 100, 120);
  doc.line(margin, y, pageW - margin, y);
  y += 5;
  doc.setFontSize(7.5);
  doc.setTextColor(180, 100, 120);
  doc.setFont("helvetica", "italic");
  doc.text(
    `© ${(/* @__PURE__ */ new Date()).getFullYear()} ${APP_NAME} — AI-Powered Maternal Health`,
    margin,
    y
  );
  doc.save(`maternal_risk_report_${Date.now()}.pdf`);
}
function ReportPage() {
  const navigate = useNavigate();
  const [prediction, setPrediction] = reactExports.useState(null);
  const [isPdfLoading, setIsPdfLoading] = reactExports.useState(false);
  reactExports.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setPrediction(parsed);
      }
    } catch {
      console.warn("Failed to parse stored prediction from localStorage.");
    }
  }, []);
  const reportDate = prediction ? new Date(prediction.timestamp).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }) : (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
  const isHighRisk = (prediction == null ? void 0 : prediction.result.riskCategory) === "High Risk";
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
  const handleBack = () => navigate({ to: "/predict" });
  if (!prediction) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Layout, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        "data-ocid": "report.empty_state",
        className: "flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-full bg-primary/10 p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "w-12 h-12 text-primary" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center max-w-md", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-display font-semibold text-foreground mb-2", children: "No Report Available" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm leading-relaxed", children: "No prediction data found. Please complete a risk assessment first, then return here to view and download your report." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              "data-ocid": "report.go_to_predict_button",
              onClick: handleBack,
              className: "gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-4 h-4" }),
                "Go to Prediction"
              ]
            }
          )
        ]
      }
    ) });
  }
  const { input, result } = prediction;
  const pregnancyMonth = resolvePregnancyMonth(prediction);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Layout, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      "data-ocid": "report.page",
      className: "max-w-3xl mx-auto px-4 py-8 space-y-6",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            "data-ocid": "report.action_bar",
            className: "flex flex-wrap items-center justify-between gap-3 print:hidden",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  "data-ocid": "report.back_button",
                  variant: "ghost",
                  onClick: handleBack,
                  className: "gap-2 text-muted-foreground hover:text-foreground",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-4 h-4" }),
                    "Back to Prediction"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Button,
                  {
                    "data-ocid": "report.print_button",
                    variant: "outline",
                    onClick: handlePrint,
                    className: "gap-2",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Printer, { className: "w-4 h-4" }),
                      "Print"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Button,
                  {
                    "data-ocid": "report.download_pdf_button",
                    onClick: handleDownloadPDF,
                    disabled: isPdfLoading,
                    className: "gap-2",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" }),
                      isPdfLoading ? "Generating PDF…" : "Download PDF"
                    ]
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TrimesterHeader, { result, pregnancyMonth }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Card,
          {
            "data-ocid": "report.header_card",
            className: "elevation-card overflow-hidden",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "px-6 py-5 border-b border-border",
                  style: {
                    background: "linear-gradient(135deg, oklch(0.97 0.03 15 / 0.5), oklch(0.95 0.04 290 / 0.3))"
                  },
                  children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-4", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: "w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-md shrink-0",
                          style: { boxShadow: "0 4px 12px oklch(0.63 0.16 15 / 0.30)" },
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { size: 22, className: "text-primary-foreground" })
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground uppercase tracking-widest mb-0.5", children: "Maternal Health Assessment" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "font-display text-xl text-foreground", children: "Pregnancy Risk Report" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: APP_NAME })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      Badge,
                      {
                        variant: "outline",
                        className: "text-xs shrink-0 border-primary/30 text-primary bg-primary/10",
                        children: "AI Report"
                      }
                    )
                  ] })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "pt-4", children: [
                input.patientName && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 border border-primary/20 rounded-xl px-4 py-2.5 mb-4 bg-primary/5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(User, { size: 16, className: "text-primary shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Patient" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-foreground", children: input.patientName })
                  ] }),
                  input.lmpDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "LMP" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: input.lmpDate })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { className: "grid grid-cols-2 gap-x-6 gap-y-2 text-sm", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "text-muted-foreground", children: "Report Date" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "font-medium text-foreground", children: reportDate })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "text-muted-foreground", children: "Report ID" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("dd", { className: "font-mono text-xs text-foreground", children: [
                      "MAT-",
                      String(prediction.timestamp).slice(-8)
                    ] })
                  ] })
                ] })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { "data-ocid": "report.patient_data_card", className: "elevation-card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-4 h-4 text-primary" }),
              "Clinical Parameters"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "9 antenatal parameters collected for this assessment" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full", "aria-label": "Patient clinical parameters", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b border-border", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide pb-2 w-1/2", children: "Parameter" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide pb-2", children: "Value" })
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: CLINICAL_FIELDS.map((field) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                DataRow,
                {
                  label: field.label,
                  value: field.format(input[field.key]),
                  unit: field.unit
                },
                field.key
              )) })
            ] }),
            input.patientNotes && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 pt-4 border-t border-border", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1", children: "Clinical Notes" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground italic", children: input.patientNotes })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Card,
          {
            "data-ocid": "report.risk_result_card",
            className: `elevation-card border-2 ${isHighRisk ? "border-destructive/40" : "border-accent/40"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-4 h-4 text-primary" }),
                "Risk Classification Result"
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center gap-4", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(RiskBadge, { category: result.riskCategory }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between text-xs text-muted-foreground mb-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Risk Probability Score" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "span",
                        {
                          "data-ocid": "report.probability_value",
                          className: `font-bold text-sm ${isHighRisk ? "text-destructive" : "text-accent"}`,
                          children: [
                            (result.probability * 100).toFixed(1),
                            "%"
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-3 bg-muted rounded-full overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        "data-ocid": "report.probability_bar",
                        className: `h-full rounded-full transition-all duration-700 ${isHighRisk ? "bg-destructive" : "bg-accent"}`,
                        style: {
                          width: `${(result.probability * 100).toFixed(1)}%`
                        }
                      }
                    ) })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Separator, {}),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { "data-ocid": "report.interpretation_section", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-semibold text-foreground mb-2", children: "Clinical Interpretation" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground leading-relaxed", children: result.interpretation })
                ] })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          PregnancySuggestionsSection,
          {
            result,
            pregnancyMonth
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          MonthChecklistSection,
          {
            result,
            pregnancyMonth
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          PersonalizedAdviceSection,
          {
            result,
            pregnancyMonth,
            notes: input.patientNotes
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ActionPlanSection, { input }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Card,
          {
            "data-ocid": "report.disclaimer_card",
            className: "bg-primary/5 border-primary/20",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Info,
                {
                  className: "w-5 h-5 text-primary shrink-0 mt-0.5",
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-semibold text-foreground mb-1", children: "Important Medical Guidance" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground leading-relaxed", children: [
                  "This AI-generated report is a",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "clinical decision support tool" }),
                  " designed to assist healthcare providers. It is",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "not a substitute" }),
                  " for professional medical diagnosis, clinical judgment, or qualified healthcare advice. Always consult a registered medical practitioner, obstetrician, or gynaecologist before making any clinical decisions."
                ] })
              ] })
            ] }) })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex flex-wrap justify-end gap-3 print:hidden pb-4",
            "data-ocid": "report.bottom_actions",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  "data-ocid": "report.bottom_print_button",
                  variant: "outline",
                  onClick: handlePrint,
                  className: "gap-2",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Printer, { className: "w-4 h-4" }),
                    "Print"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  "data-ocid": "report.bottom_download_pdf_button",
                  onClick: handleDownloadPDF,
                  disabled: isPdfLoading,
                  className: "gap-2",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" }),
                    isPdfLoading ? "Generating PDF…" : "Download PDF"
                  ]
                }
              )
            ]
          }
        )
      ]
    }
  ) });
}
export {
  ReportPage as default
};

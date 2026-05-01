import { c as createLucideIcon, u as useAuth, j as jsxRuntimeExports, a as useNavigate, B as Button, b as useActor, d as useQuery, S as Skeleton, e as createActor, g as getPredictionHistory } from "./index-D9WhgZj-.js";
import { B as Badge } from "./badge-CgqjA27Y.js";
import { C as Card, a as CardContent, b as CardHeader, c as CardTitle } from "./card-CFNp0gM9.js";
import { L as Layout, S as Stethoscope, F as FileUp, C as ClipboardList, B as Bot, N as Newspaper, a as Building2, b as FlaskConical, c as ChartColumn } from "./Layout-DuElQiMZ.js";
import { m as motion } from "./proxy-tm2p9myb.js";
import { A as Activity } from "./activity-DdWJMzLV.js";
import { C as CirclePlus } from "./circle-plus-UU0ZMP38.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
];
const ArrowRight = createLucideIcon("arrow-right", __iconNode);
const FEATURE_CARDS = [
  {
    id: "predict",
    title: "Risk Prediction",
    description: "Enter antenatal data to get an AI-powered pregnancy risk classification instantly.",
    icon: Stethoscope,
    route: "/predict",
    gradient: "from-primary/20 to-primary/5",
    iconBg: "bg-primary/20 text-primary border-primary/30",
    ocid: "dashboard.predict_card",
    goOcid: "dashboard.predict_go_button"
  },
  {
    id: "upload",
    title: "Upload PDF",
    description: "Upload a patient PDF report for automated data extraction and risk prediction.",
    icon: FileUp,
    route: "/upload",
    gradient: "from-secondary/20 to-secondary/5",
    iconBg: "bg-secondary/20 text-secondary-foreground border-secondary/30",
    ocid: "dashboard.upload_card",
    goOcid: "dashboard.upload_go_button"
  },
  {
    id: "history",
    title: "Patient History",
    description: "View all past predictions with outcomes, confidence scores and clinical data.",
    icon: ClipboardList,
    route: "/history",
    gradient: "from-accent/20 to-accent/5",
    iconBg: "bg-accent/20 text-accent border-accent/30",
    ocid: "dashboard.history_card",
    goOcid: "dashboard.history_go_button"
  },
  {
    id: "chatbot",
    title: "Health Chatbot",
    description: "Chat with our AI assistant for maternal health guidance and pregnancy queries.",
    icon: Bot,
    route: "/chatbot",
    gradient: "from-primary/15 to-primary/5",
    iconBg: "bg-primary/15 text-primary border-primary/25",
    ocid: "dashboard.chatbot_card",
    goOcid: "dashboard.chatbot_go_button"
  },
  {
    id: "news",
    title: "Health News",
    description: "Stay updated with the latest pregnancy and maternal health news and insights.",
    icon: Newspaper,
    route: "/news",
    gradient: "from-muted to-muted/40",
    iconBg: "bg-muted text-muted-foreground border-border",
    ocid: "dashboard.news_card",
    goOcid: "dashboard.news_go_button"
  },
  {
    id: "schemes",
    title: "Gov. Schemes",
    description: "Explore support programs like Janani Suraksha Yojana and PMMVY for mothers.",
    icon: Building2,
    route: "/schemes",
    gradient: "from-secondary/15 to-secondary/5",
    iconBg: "bg-secondary/15 text-secondary-foreground border-secondary/25",
    ocid: "dashboard.schemes_card",
    goOcid: "dashboard.schemes_go_button"
  },
  {
    id: "technology",
    title: "AI Technology",
    description: "Learn how AI, wearables, and telemedicine are transforming maternal care.",
    icon: FlaskConical,
    route: "/technology",
    gradient: "from-accent/15 to-accent/5",
    iconBg: "bg-accent/15 text-accent border-accent/25",
    ocid: "dashboard.technology_card",
    goOcid: "dashboard.technology_go_button"
  }
];
function WallPhotos() {
  const frames = [
    { x: 0, y: 0, w: 44, h: 36, color: "#f9a8c9", delay: 0.1 },
    { x: 52, y: 4, w: 36, h: 44, color: "#c4b5fd", delay: 0.2 },
    { x: 0, y: 44, w: 36, h: 28, color: "#86efac", delay: 0.3 },
    { x: 42, y: 52, w: 46, h: 34, color: "#fcd34d", delay: 0.4 },
    { x: 96, y: 0, w: 38, h: 30, color: "#fca5a5", delay: 0.15 },
    { x: 94, y: 38, w: 32, h: 42, color: "#93c5fd", delay: 0.25 }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "svg",
    {
      viewBox: "0 0 136 88",
      width: "136",
      height: "88",
      "aria-hidden": "true",
      className: "opacity-80",
      children: frames.map((f) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.g,
        {
          initial: { opacity: 0, scale: 0.8 },
          animate: { opacity: 1, scale: 1 },
          transition: { delay: f.delay, duration: 0.5, ease: "easeOut" },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "rect",
              {
                x: f.x,
                y: f.y,
                width: f.w,
                height: f.h,
                rx: "3",
                fill: f.color,
                fillOpacity: "0.25",
                stroke: f.color,
                strokeWidth: "1.5"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "rect",
              {
                x: f.x + 3,
                y: f.y + 3,
                width: f.w - 6,
                height: f.h - 6,
                rx: "1.5",
                fill: f.color,
                fillOpacity: "0.4"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "ellipse",
              {
                cx: f.x + f.w / 2,
                cy: f.y + f.h / 2 - 3,
                rx: "4",
                ry: "5",
                fill: f.color,
                fillOpacity: "0.7"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "line",
              {
                x1: f.x + f.w / 2,
                y1: f.y + f.h / 2 + 2,
                x2: f.x + f.w / 2,
                y2: f.y + f.h / 2 + 8,
                stroke: f.color,
                strokeWidth: "2.5",
                strokeOpacity: "0.7"
              }
            )
          ]
        },
        `${f.x}-${f.y}`
      ))
    }
  );
}
function AnimatedHeroImage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex items-end justify-center gap-4 select-none", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, x: -20 },
        animate: { opacity: 1, x: 0 },
        transition: { duration: 0.8, ease: "easeOut" },
        className: "self-center mb-4 hidden sm:block",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(WallPhotos, {}),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[9px] text-center text-muted-foreground mt-1 font-medium tracking-wide", children: "Precious memories" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, scale: 0.95 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 0.8, ease: "easeOut" },
        className: "relative",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            motion.div,
            {
              animate: { y: [0, -8, 0] },
              transition: {
                duration: 4,
                ease: "easeInOut",
                repeat: Number.POSITIVE_INFINITY,
                repeatType: "loop"
              },
              className: "w-28 h-32 sm:w-36 sm:h-40 rounded-2xl overflow-hidden shadow-lg border-2 border-primary/20",
              style: {
                boxShadow: "0 8px 32px oklch(0.63 0.16 15 / 0.18)"
              },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "img",
                {
                  src: "/assets/generated/pregnant-woman-kids-wall.dim_600x700.png",
                  alt: "Pregnant woman lovingly viewing children's photos on the wall",
                  className: "w-full h-full object-cover object-top"
                }
              )
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            motion.div,
            {
              animate: { opacity: [0.3, 0.6, 0.3] },
              transition: {
                duration: 4,
                ease: "easeInOut",
                repeat: Number.POSITIVE_INFINITY
              },
              className: "absolute -inset-2 rounded-3xl bg-primary/10 -z-10"
            }
          )
        ]
      }
    )
  ] });
}
function riskBadgeClasses(category) {
  const normalised = category.trim().toLowerCase();
  if (normalised === "high risk") return "badge-alert";
  return "badge-success";
}
function PredictionRow({
  record,
  index
}) {
  const dateStr = new Date(
    Number(record.result.timestamp / 1000000n)
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
  const patientLabel = record.input.patientName ? record.input.patientName : `Age ${record.input.age.toString()}`;
  const trimesterRaw = record.result.trimester || "";
  const trimester = trimesterRaw === "Unknown" ? "" : trimesterRaw;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      "data-ocid": `dashboard.recent_prediction.item.${index + 1}`,
      className: "flex items-center justify-between py-3 border-b border-border last:border-0",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-0.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium text-foreground truncate", children: patientLabel }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
            trimester ? `${trimester} · ` : "",
            "BP",
            " ",
            record.input.systolicBP.toString(),
            "/",
            record.input.diastolicBP.toString(),
            " · ",
            dateStr
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 shrink-0 ml-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-semibold text-foreground", children: [
            Math.round(record.result.probability * 100),
            "%"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: riskBadgeClasses(record.result.riskCategory), children: record.result.riskCategory })
        ] })
      ]
    }
  );
}
function RecentPredictions() {
  const { token } = useAuth();
  const { actor, isFetching: actorLoading } = useActor(createActor);
  const navigate = useNavigate();
  const { data: records, isLoading } = useQuery({
    queryKey: ["predictionHistory", token],
    queryFn: async () => {
      if (!actor || !token) return [];
      return getPredictionHistory(actor, token);
    },
    enabled: !!actor && !actorLoading && !!token
  });
  const recent = records ? [...records].slice(-3).reverse() : [];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Card,
    {
      "data-ocid": "dashboard.recent_predictions.panel",
      className: "elevation-card",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "flex flex-row items-center justify-between pb-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChartColumn, { size: 18, className: "text-primary" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold text-foreground", children: "Recent Predictions" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              variant: "ghost",
              size: "sm",
              "data-ocid": "dashboard.view_all_history_button",
              onClick: () => navigate({ to: "/history" }),
              className: "text-xs text-primary hover:text-primary/80 gap-1",
              children: [
                "View all ",
                /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { size: 12 })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-0", children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            "data-ocid": "dashboard.recent_predictions.loading_state",
            className: "flex flex-col gap-3",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-10 w-full" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-10 w-full" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-10 w-full" })
            ]
          }
        ) : recent.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            "data-ocid": "dashboard.recent_predictions.empty_state",
            className: "flex flex-col items-center justify-center py-8 gap-3 text-center",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Activity, { size: 22, className: "text-primary" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: "No predictions yet" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "Run your first analysis to see results here." })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  size: "sm",
                  "data-ocid": "dashboard.start_prediction_button",
                  onClick: () => navigate({ to: "/predict" }),
                  className: "mt-1 gap-2",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlus, { size: 14 }),
                    "Start Prediction"
                  ]
                }
              )
            ]
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col", children: recent.map((record, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(PredictionRow, { record, index: i }, record.id)) }) })
      ]
    }
  );
}
function FeatureCard({
  title,
  description,
  icon: Icon,
  route,
  gradient,
  iconBg,
  ocid,
  goOcid
}) {
  const navigate = useNavigate();
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Card,
    {
      "data-ocid": ocid,
      className: `group bg-gradient-to-br ${gradient} border border-border/60 hover:shadow-md hover:-translate-y-0.5 transition-smooth cursor-pointer overflow-hidden`,
      onClick: () => navigate({ to: route }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-5 flex flex-col gap-3 h-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: `inline-flex items-center justify-center w-10 h-10 rounded-xl border ${iconBg}`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { size: 20 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-semibold text-foreground text-sm mb-1", children: title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground leading-relaxed line-clamp-2", children: description })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            size: "sm",
            variant: "outline",
            "data-ocid": goOcid,
            onClick: (e) => {
              e.stopPropagation();
              navigate({ to: route });
            },
            className: "w-full flex items-center justify-center gap-1.5 text-xs group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-smooth",
            "aria-label": `Go to ${title}`,
            children: [
              "Open ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { size: 12 })
            ]
          }
        )
      ] })
    }
  );
}
function DashboardPage() {
  const { profile } = useAuth();
  const displayName = (profile == null ? void 0 : profile.identifier) ? profile.identifier.includes("@") ? profile.identifier.split("@")[0] : profile.identifier : "there";
  const greeting = (() => {
    const h = (/* @__PURE__ */ new Date()).getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Layout, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 md:p-8 max-w-7xl mx-auto space-y-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      motion.section,
      {
        "data-ocid": "dashboard.welcome.section",
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6, ease: "easeOut" },
        className: "rounded-2xl overflow-hidden border border-border/60 shadow-sm",
        style: {
          background: "linear-gradient(135deg, oklch(0.97 0.03 15 / 0.8), oklch(0.95 0.04 290 / 0.5))"
        },
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-6 py-6 flex flex-col sm:flex-row sm:items-center gap-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatedHeroImage, {}) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground font-medium uppercase tracking-wider mb-0.5", children: [
              greeting,
              " 🌸"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "h1",
              {
                "data-ocid": "dashboard.welcome.identifier",
                className: "text-xl font-display font-bold text-foreground capitalize truncate max-w-xs",
                children: displayName
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-0.5", children: "Your maternal health dashboard is ready" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:text-right shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Badge,
              {
                variant: "outline",
                className: "text-xs text-primary border-primary/30 bg-primary/10 mb-2 font-medium",
                children: "✨ AI-Powered Platform"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground leading-relaxed max-w-xs", children: "High-Risk Pregnancy Classification & Maternal Health Support — powered by Random Forest AI" })
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { "data-ocid": "dashboard.features.section", className: "lg:col-span-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary", children: "✦" }),
          " Quick Access"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4", children: FEATURE_CARDS.map((card, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { delay: 0.1 + i * 0.06, duration: 0.4 },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(FeatureCard, { ...card })
          },
          card.id
        )) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary", children: "✦" }),
          " Recent Activity"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(RecentPredictions, {})
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "section",
      {
        "data-ocid": "dashboard.system_overview.section",
        className: "rounded-xl border border-border/60 px-6 py-5",
        style: {
          background: "linear-gradient(135deg, oklch(0.96 0.03 15 / 0.4), oklch(0.97 0.02 40 / 0.6))"
        },
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-semibold uppercase tracking-wider text-primary mb-1.5 flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { size: 12 }),
              " How It Works"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-foreground leading-relaxed", children: [
              "PregnancyRisk AI uses a",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-primary", children: "Random Forest classification algorithm" }),
              " ",
              "trained on real antenatal care data to identify pregnancy risk levels. Enter patient data manually or upload PDF reports for instant AI-powered analysis."
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2 shrink-0 sm:text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex sm:flex-col gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "badge-success text-xs", children: "Low Risk" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Healthy" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "badge-alert text-xs", children: "High Risk" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Needs care" })
            ] })
          ] }) })
        ] })
      }
    )
  ] }) });
}
export {
  DashboardPage as default
};

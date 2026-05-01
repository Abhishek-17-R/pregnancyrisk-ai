/**
 * NewsPage.tsx — Categorized static maternal health news articles.
 *
 * Features:
 *   • 10 hardcoded news articles across 5 categories
 *   • Category filter tabs at top with article counts
 *   • Each article: title, date, category badge, summary, expandable content
 *   • "Read More" / "Show Less" toggle per article
 */

import { Button } from "@/components/ui/button";
import { Newspaper } from "lucide-react";
import { useState } from "react";
import { Layout } from "../components/Layout";

// ─── Types & Data ─────────────────────────────────────────────────────────────

/** Available news categories */
type NewsCategory =
  | "Antenatal Care"
  | "Nutrition"
  | "Mental Health"
  | "Vaccinations"
  | "Technology in Healthcare";

interface NewsArticle {
  id: number;
  title: string;
  date: string;
  category: NewsCategory;
  summary: string; // 2-3 sentence preview
  fullContent: string; // expanded content
}

/** Static news articles — all content hardcoded for academic purposes */
const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 1,
    title:
      "WHO Updates Antenatal Care Recommendations: 8 Contacts Now Standard",
    date: "12 March 2025",
    category: "Antenatal Care",
    summary:
      "The World Health Organization has revised its global antenatal care guidelines, increasing the recommended number of contacts from 4 to 8. The updated framework emphasizes early detection of complications and improved birth outcomes.",
    fullContent:
      "The revised WHO antenatal care model recommends 8 contact visits at 12, 20, 26, 30, 34, 36, 38, and 40 weeks of gestation. This increased frequency is associated with a 38% reduction in perinatal mortality in low- and middle-income countries. The new guidelines also emphasize supportive communication between providers and mothers, integration of mental health screening, and nutritional counseling at every contact. Countries like India are adapting these recommendations through the PMSMA (Pradhan Mantri Surakshit Matritva Abhiyan) scheme, offering free quality ANC on the 9th of every month. Healthcare workers are being trained to detect warning signs earlier and manage comorbidities like gestational diabetes and anemia during routine visits.",
  },
  {
    id: 2,
    title:
      "India's Maternal Mortality Ratio Drops to 97 per Lakh Live Births: MoHFW",
    date: "5 February 2025",
    category: "Antenatal Care",
    summary:
      "India's Ministry of Health and Family Welfare reports a significant decline in Maternal Mortality Ratio (MMR), reflecting improved obstetric care, institutional deliveries, and expanded ANC coverage across states.",
    fullContent:
      "India's MMR has declined from 130 (2014–16) to 97 (2018–20), according to the Office of the Registrar General of India. States like Kerala (19), Maharashtra (38), and Tamil Nadu (54) lead in low MMR, while states like Uttar Pradesh (167) and Madhya Pradesh (163) still require targeted interventions. Key drivers of improvement include: 89% institutional delivery rate nationally, increased coverage of Janani Suraksha Yojana (JSY), deployment of ASHAs for last-mile connectivity, and enhanced Emergency Obstetric Care (EmOC) centres. The target under Sustainable Development Goals (SDG) is to reduce MMR to below 70 per 1,00,000 live births by 2030.",
  },
  {
    id: 3,
    title:
      "Iron and Folic Acid Supplementation Significantly Reduces Anemia in Pregnant Women",
    date: "28 January 2025",
    category: "Nutrition",
    summary:
      "A multi-center study across five Indian states demonstrates that consistent Iron and Folic Acid (IFA) supplementation reduces anemia prevalence among pregnant women by 45% when combined with dietary counseling.",
    fullContent:
      "The study, conducted across Rajasthan, Bihar, Maharashtra, Tamil Nadu, and Odisha, followed 12,000 pregnant women over 18 months. Results showed that women who received weekly IFA supplements alongside nutrition counseling had hemoglobin levels averaging 11.4 g/dL at term, compared to 9.8 g/dL in the control group. Researchers emphasize the critical role of Vitamin C co-administration to enhance iron absorption. The National Iron Plus Initiative (NIPI) now recommends 100 mg elemental iron + 500 mcg folic acid daily from the first trimester. Anemia in pregnancy is associated with maternal mortality, preterm birth, and low birth weight — making supplementation a cornerstone of ANC.",
  },
  {
    id: 4,
    title:
      "Omega-3 Fatty Acids During Pregnancy Linked to Improved Fetal Brain Development",
    date: "14 March 2025",
    category: "Nutrition",
    summary:
      "A longitudinal cohort study published in the Journal of Maternal-Fetal Medicine finds that adequate omega-3 (DHA/EPA) intake during the second trimester is associated with higher cognitive scores in children at age 3.",
    fullContent:
      "Docosahexaenoic acid (DHA), an omega-3 fatty acid, is essential for fetal brain and retinal development, particularly in the third trimester when brain growth is most rapid. The study followed 3,200 mother-child pairs across 7 years. Children born to mothers with adequate DHA levels (≥200 mg/day) scored 8–12 points higher on cognitive assessments at ages 3 and 5. Dietary sources rich in DHA include fatty fish (salmon, mackerel, sardines), flaxseeds, walnuts, and fortified foods. For vegetarians, algae-based DHA supplements are recommended. The Indian Council of Medical Research (ICMR) recommends at least 200 mg DHA daily during pregnancy and lactation.",
  },
  {
    id: 5,
    title:
      "Perinatal Depression Affects 1 in 5 Women in India: Call for Routine Screening",
    date: "20 February 2025",
    category: "Mental Health",
    summary:
      "A national survey highlights that 22% of pregnant and postpartum women in India experience symptoms of depression or anxiety, yet fewer than 5% receive any mental health support during ANC visits.",
    fullContent:
      "The survey, conducted by NIMHANS, reveals alarming gaps in perinatal mental health care. Risk factors identified include domestic violence, financial stress, poor social support, history of mental illness, and unplanned pregnancies. The Edinburgh Postnatal Depression Scale (EPDS) is recommended as a simple 10-item screening tool that can be administered by ANMs and ASHAs. Untreated perinatal depression is associated with poor bonding, developmental delays in children, and increased risk of maternal suicide. The study recommends integration of mental health screening into routine ANC protocols and training frontline health workers in basic counseling techniques.",
  },
  {
    id: 6,
    title:
      "Mindfulness-Based Interventions Reduce Prenatal Anxiety in High-Risk Pregnancies",
    date: "7 January 2025",
    category: "Mental Health",
    summary:
      "A randomized controlled trial shows that 8-week mindfulness-based stress reduction (MBSR) programs significantly reduce anxiety and cortisol levels in pregnant women classified as high-risk, improving both maternal and fetal outcomes.",
    fullContent:
      "The RCT enrolled 420 high-risk pregnant women (gestational hypertension or diabetes) across three urban hospitals. The intervention group underwent weekly 90-minute MBSR sessions alongside standard ANC. Results at 36 weeks showed: 42% reduction in anxiety scores (GAD-7), lower salivary cortisol levels, improved sleep quality, and reduced preterm birth rates (8% vs 14% in the control group). Researchers also noted higher birth weight in the intervention group. Mindfulness practices included body scanning, breath awareness, and gentle yoga. The authors call for inclusion of MBSR as a standard component of high-risk ANC protocols in India.",
  },
  {
    id: 7,
    title:
      "Tetanus Toxoid Vaccination Coverage Reaches 92% Among Pregnant Women Nationally",
    date: "3 March 2025",
    category: "Vaccinations",
    summary:
      "India's Universal Immunization Programme reports near-universal Tetanus Toxoid (TT) vaccination coverage among registered pregnant women, a milestone in the fight against neonatal tetanus.",
    fullContent:
      "Neonatal tetanus, once a major killer of newborns in India, has been reduced to near-elimination status thanks to sustained TT vaccination efforts. The standard schedule includes TT-1 at the first ANC visit and TT-2 four weeks later (or a booster for previously vaccinated women). Coverage improved from 78% in 2015 to 92% in 2024. Key factors include ASHA mobilization, mobile health camps in tribal areas, and digital tracking via the Mother and Child Tracking System (MCTS). India aims to maintain neonatal tetanus elimination status (< 1 case per 1,000 live births in every district) as per WHO criteria.",
  },
  {
    id: 8,
    title:
      "Influenza Vaccination During Pregnancy Protects Both Mother and Newborn",
    date: "22 February 2025",
    category: "Vaccinations",
    summary:
      "New evidence confirms that influenza vaccination in the second or third trimester reduces severe respiratory illness in mothers by 50% and provides passive immunity to newborns for the first 6 months of life.",
    fullContent:
      "A meta-analysis of 18 studies across Asia, Africa, and Latin America confirms that maternal influenza vaccination is safe and highly effective. Antibodies transferred via the placenta protect newborns — who cannot receive their own flu vaccine before 6 months — from severe influenza and related complications. The study found a 50% reduction in lab-confirmed influenza in vaccinated mothers and a 40% reduction in infant hospitalizations. India's NTAGI recommends flu vaccination for pregnant women, especially those with comorbidities like diabetes or heart disease. Vaccination is recommended any time during pregnancy, but preferably before flu season (October–January).",
  },
  {
    id: 9,
    title:
      "AI-Powered Fetal Heart Rate Monitoring System Deployed in 500 Rural Health Centres",
    date: "18 March 2025",
    category: "Technology in Healthcare",
    summary:
      "The Ministry of Health and Family Welfare has rolled out an AI-enabled portable CTG device across 500 rural primary health centres, enabling real-time fetal monitoring in resource-limited settings.",
    fullContent:
      "The AI-CTG device uses deep learning algorithms trained on over 1 million fetal heart rate (FHR) tracings to automatically classify patterns as normal, suspicious, or pathological. The portable, solar-powered device connects to a cloud platform via 4G, enabling remote review by senior obstetricians. In the pilot phase across Jharkhand and Chhattisgarh, the system detected fetal distress 22 minutes earlier on average than manual assessment, leading to timely emergency interventions. The device costs ₹35,000 — significantly cheaper than conventional CTG machines (₹3–5 lakhs). The initiative is part of the Digital Health Mission's focus on AI-assisted diagnostics for underserved maternal health settings.",
  },
  {
    id: 10,
    title:
      "Telemedicine Consultations for High-Risk Pregnancies Increase Access in Remote Areas",
    date: "9 March 2025",
    category: "Technology in Healthcare",
    summary:
      "A government-backed telemedicine initiative has enabled over 2 lakh high-risk pregnant women in remote districts to consult specialist obstetricians, reducing the need for long-distance travel and improving timely care.",
    fullContent:
      "The eSanjeevani Maternity platform connects district hospitals with medical college specialists for complex obstetric cases. High-risk women — identified via AI screening tools at PHC level — are referred to weekly teleconsultation sessions. Data from 2024 shows that 2.3 lakh consultations were conducted, with a 68% resolution rate at the primary level, reducing unnecessary referrals to tertiary hospitals. Cases handled via telemedicine include gestational diabetes management, hypertensive disorders, fetal growth restriction monitoring, and mental health counseling. The platform also enables remote training for ANMs and nurses in detecting high-risk pregnancies.",
  },
];

/** All category filter options including "All" */
const CATEGORIES: Array<NewsCategory | "All"> = [
  "All",
  "Antenatal Care",
  "Nutrition",
  "Mental Health",
  "Vaccinations",
  "Technology in Healthcare",
];

/** Per-category badge color classes */
const CATEGORY_COLORS: Record<NewsCategory, string> = {
  "Antenatal Care": "bg-primary/15 text-primary border-primary/30",
  Nutrition: "bg-accent/20 text-accent-foreground border-accent/30",
  "Mental Health":
    "bg-secondary/20 text-secondary-foreground border-secondary/30",
  Vaccinations: "bg-muted text-foreground border-border",
  "Technology in Healthcare": "bg-muted text-foreground border-border",
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function NewsPage() {
  // Active category filter state
  const [activeCategory, setActiveCategory] = useState<NewsCategory | "All">(
    "All",
  );
  // Set of article IDs whose full content is expanded
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  /** Filter articles by currently selected category */
  const filteredArticles =
    activeCategory === "All"
      ? NEWS_ARTICLES
      : NEWS_ARTICLES.filter((a) => a.category === activeCategory);

  /** Toggle expanded state for a single article */
  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* ── Page Header ────────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Newspaper size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-display font-semibold text-foreground">
              Maternal Health News
            </h1>
            <p className="text-sm text-muted-foreground">
              Latest updates in pregnancy care, nutrition, vaccinations, and
              health technology
            </p>
          </div>
        </div>

        {/* ── Category Filter Tabs ────────────────────────────────────── */}
        <div
          data-ocid="news.filter.tab"
          className="flex flex-wrap gap-2 pb-2 border-b border-border"
        >
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setActiveCategory(cat)}
              data-ocid={`news.filter.${cat.toLowerCase().replace(/\s+/g, "_")}`}
              className={[
                "px-4 py-1.5 rounded-full text-sm font-medium transition-smooth border",
                activeCategory === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {cat}
              {cat !== "All" && (
                <span className="ml-1.5 text-xs opacity-60">
                  ({NEWS_ARTICLES.filter((a) => a.category === cat).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Articles List ───────────────────────────────────────────── */}
        <div className="space-y-4" data-ocid="news.list">
          {filteredArticles.map((article, idx) => (
            <article
              key={article.id}
              data-ocid={`news.item.${idx + 1}`}
              className="elevation-card p-5 space-y-3 hover:shadow-md transition-smooth"
            >
              {/* Article header: title + date + category badge */}
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-foreground text-base leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    {article.date}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full border font-medium shrink-0 ${CATEGORY_COLORS[article.category]}`}
                >
                  {article.category}
                </span>
              </div>

              {/* Summary paragraph */}
              <p className="text-sm text-muted-foreground leading-relaxed">
                {article.summary}
              </p>

              {/* Expanded full content — only shown when toggled */}
              {expandedIds.has(article.id) && (
                <div className="bg-muted/40 rounded-md p-4 text-sm text-foreground leading-relaxed border border-border">
                  {article.fullContent}
                </div>
              )}

              {/* Read More / Show Less toggle */}
              <Button
                variant="ghost"
                size="sm"
                data-ocid={`news.read_more.${idx + 1}`}
                onClick={() => toggleExpand(article.id)}
                className="text-primary hover:text-primary hover:bg-primary/10 px-0 h-auto py-1 text-sm"
              >
                {expandedIds.has(article.id) ? "Show Less ↑" : "Read More ↓"}
              </Button>
            </article>
          ))}

          {/* Empty state — shown if category has no articles (shouldn't happen with static data) */}
          {filteredArticles.length === 0 && (
            <div
              data-ocid="news.empty_state"
              className="text-center py-16 text-muted-foreground"
            >
              No articles found for this category.
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

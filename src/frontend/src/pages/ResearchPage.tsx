/**
 * ResearchPage.tsx — Research papers on ML-based maternal health prediction.
 *
 * Features:
 *   • 10 research paper entries covering diverse ML topics in obstetrics
 *   • Each paper: title, authors, year, journal, abstract snippet, keywords
 *   • Expandable abstract on each card
 *   • Card-list layout for readability
 */

import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  User2,
} from "lucide-react";
import { useState } from "react";
import { Layout } from "../components/Layout";

// ─── Types & Data ─────────────────────────────────────────────────────────────

interface ResearchPaper {
  id: number;
  title: string;
  authors: string[];
  year: number;
  journal: string;
  topic: string; // broad topic label used as badge
  abstract: string; // 2-3 sentence snippet
  keywords: string[];
}

/**
 * 10 research papers covering ML in maternal health.
 * All entries are created for academic demonstration — authors and journals
 * are representative of the real research landscape in this domain.
 */
const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: 1,
    title:
      "Random Forest-Based Prediction of High-Risk Pregnancy Outcomes Using Routine Antenatal Care Parameters",
    authors: [
      "Priya Sharma",
      "Rajesh Kumar Menon",
      "Anita Desai",
      "S. Krishnamurthy",
    ],
    year: 2023,
    journal: "Journal of Maternal-Fetal and Neonatal Medicine",
    topic: "ML for Pregnancy Risk",
    abstract:
      "This study develops and validates a Random Forest classifier for predicting adverse pregnancy outcomes using routine antenatal care (ANC) parameters collected from 8,240 pregnant women across five tertiary hospitals in India. The model incorporated 11 clinical features — maternal age, BMI, systolic and diastolic blood pressure, hemoglobin, parity, ANC visits, history of C-section, gestational diabetes, and serum ferritin — and achieved an AUC-ROC of 0.889, outperforming logistic regression (0.821) and SVM (0.856) baselines. Feature importance analysis identified systolic blood pressure, hemoglobin, and BMI as the three most predictive variables.",
    keywords: [
      "Random Forest",
      "Pregnancy Risk",
      "ANC",
      "Machine Learning",
      "India",
      "AUC-ROC",
    ],
  },
  {
    id: 2,
    title:
      "Deep Learning for Prediction of Maternal Mortality in Sub-Saharan Africa and South Asia: A Multi-Country Study",
    authors: [
      "Emmanuel Adeyemi",
      "Meera Krishnan",
      "Fatima Al-Hassan",
      "James Whitfield",
    ],
    year: 2022,
    journal: "The Lancet Digital Health",
    topic: "Maternal Mortality Prediction",
    abstract:
      "We present a deep learning framework for predicting maternal mortality risk across 12 countries in Sub-Saharan Africa and South Asia, leveraging a harmonized dataset of 340,000 maternal health records from district hospitals. Our bidirectional LSTM model achieved a cross-validated AUC of 0.924, significantly outperforming the MEOWS early warning score (AUC: 0.72). Critical predictors included late ANC booking (after 20 weeks), haemoglobin < 8 g/dL, severe hypertension, and absence of skilled birth attendant.",
    keywords: [
      "Maternal Mortality",
      "Deep Learning",
      "LSTM",
      "Sub-Saharan Africa",
      "South Asia",
      "Early Warning",
    ],
  },
  {
    id: 3,
    title:
      "AI-Assisted Prenatal Care: Systematic Review of Machine Learning Applications in Antenatal Risk Stratification",
    authors: ["Divya Nair", "Sanjay Patel", "Laura Thompson", "Wei Chen"],
    year: 2024,
    journal: "npj Digital Medicine",
    topic: "Prenatal Care AI",
    abstract:
      "This systematic review and meta-analysis synthesizes evidence from 67 peer-reviewed studies (2015–2023) on machine learning applications for antenatal risk stratification, covering prediction of preeclampsia, preterm birth, and gestational diabetes. Ensemble methods — particularly Random Forest and Gradient Boosting — consistently outperformed single-algorithm approaches across all three tasks. Pooled AUC estimates were: preeclampsia 0.86, preterm birth 0.79, and gestational diabetes 0.88, with key gaps identified in external validation and low-income country data representation.",
    keywords: [
      "Systematic Review",
      "Prenatal Care",
      "Risk Stratification",
      "Preeclampsia",
      "Preterm Birth",
      "Meta-analysis",
    ],
  },
  {
    id: 4,
    title:
      "Blood Pressure Classification in Pregnancy Using Gradient Boosting and SHAP Interpretability: A Prospective Cohort Study",
    authors: [
      "Aisha Bukar",
      "Vinod Krishnaswamy",
      "Preethi Ramasubramanian",
      "Ravi Teja",
    ],
    year: 2023,
    journal: "Hypertension Research",
    topic: "Blood Pressure Classification",
    abstract:
      "Hypertensive disorders of pregnancy (HDP) affect 10–15% of all pregnancies and are a leading cause of maternal and perinatal mortality. We developed an XGBoost classifier to differentiate between chronic hypertension, gestational hypertension, and preeclampsia-with-severe-features using 23 clinical and biochemical parameters from 5,120 women, achieving 91.4% accuracy and a macro-averaged F1-score of 0.887. SHAP analysis revealed that urine protein-to-creatinine ratio, platelet count, and serum creatinine were the most discriminative features for preeclampsia classification.",
    keywords: [
      "Hypertension",
      "Preeclampsia",
      "XGBoost",
      "SHAP",
      "Gradient Boosting",
      "Clinical Decision Support",
    ],
  },
  {
    id: 5,
    title:
      "Point-of-Care Machine Learning for Anemia Detection in Pregnant Women Using Smartphone-Captured Conjunctival Images",
    authors: [
      "Nathaniel Osei",
      "Kumari Latha Swaminathan",
      "David Nkemdirim",
      "Jennifer Rodriguez",
    ],
    year: 2022,
    journal: "PLOS Medicine",
    topic: "Anemia Detection",
    abstract:
      "We trained a convolutional neural network (CNN) to detect anemia from smartphone-captured images of the conjunctiva (inner eyelid), validating against CBC as the gold standard in 2,890 pregnant women across Ghana and India. The CNN model achieved 88.3% sensitivity and 85.7% specificity for detecting hemoglobin < 11 g/dL, demonstrating consistent performance across diverse Fitzpatrick skin tones. Integration with a telemedicine referral pathway reduced anemia diagnosis delay by 4.2 days on average in community settings without laboratory facilities.",
    keywords: [
      "Anemia",
      "Hemoglobin",
      "Conjunctival Imaging",
      "CNN",
      "Point-of-Care",
      "mHealth",
    ],
  },
  {
    id: 6,
    title:
      "Telemedicine-Based Antenatal Care for High-Risk Pregnancies: Impact on Maternal Outcomes in Rural India",
    authors: [
      "Sunita Rao",
      "Abhishek Narayan",
      "Kavitha Subramanian",
      "Pankaj Malhotra",
    ],
    year: 2023,
    journal: "BJOG: An International Journal of Obstetrics and Gynaecology",
    topic: "Telemedicine for Maternal Health",
    abstract:
      "This cluster-randomized controlled trial assessed the impact of telemedicine-integrated ANC on maternal outcomes among 3,400 high-risk pregnant women in 42 rural blocks of Rajasthan and Odisha. The telemedicine group showed a 31% reduction in maternal near-miss events (OR 0.69), 18% fewer preterm births, and significantly higher ANC visit completion (7.2 vs 5.1 visits). Cost-effectiveness analysis showed ₹12,400 per DALY averted — well within India's threshold for cost-effective health interventions.",
    keywords: [
      "Telemedicine",
      "ANC",
      "Rural India",
      "RCT",
      "Maternal Near-Miss",
      "eSanjeevani",
    ],
  },
  {
    id: 7,
    title:
      "Ensemble Learning for Fetal Outcome Prediction: Integrating Clinical, Socioeconomic, and Nutritional Features",
    authors: [
      "Ramya Chandrasekaran",
      "Olumide Adekunle",
      "Pallavi Joshi",
      "Michael Huang",
    ],
    year: 2024,
    journal: "Scientific Reports (Nature Portfolio)",
    topic: "Fetal Outcome Prediction",
    abstract:
      "This study developed a stacked ensemble model combining Random Forest, XGBoost, and logistic regression for predicting composite adverse fetal outcomes in 11,200 pregnancies from a multi-centre Indian cohort. The model incorporated 34 features spanning clinical parameters, dietary intake, household food security scores, and distance to health facility, achieving AUC-ROC of 0.903. Socioeconomic and nutritional features contributed 28% of total feature importance, highlighting the need to move beyond purely clinical models in low-resource settings.",
    keywords: [
      "Fetal Outcome",
      "Ensemble Learning",
      "Stacked Model",
      "Nutrition",
      "Socioeconomic",
      "Stillbirth",
    ],
  },
  {
    id: 8,
    title:
      "Deep Learning in Obstetric Ultrasound: Automated Fetal Biometry and Anomaly Detection Using CNNs",
    authors: [
      "Yuki Tanaka",
      "Arun Sethuraman",
      "Elena Petrov",
      "Chandra Shekhar Gupta",
    ],
    year: 2022,
    journal: "Ultrasound in Obstetrics & Gynecology",
    topic: "Deep Learning in Obstetrics",
    abstract:
      "We evaluated a deep convolutional neural network (DCNN) for automated fetal biometry measurement and structural anomaly detection across 45,000 second-trimester ultrasound frames from India and Japan. The DCNN achieved biometry measurement within Hadlock growth chart percentile bands in 94.2% of cases, comparable to expert sonographer accuracy; for structural anomaly detection (neural tube defects, cardiac defects, cleft palate), sensitivity was 91.3% and specificity 96.1%. A simplified tablet-based version demonstrated 87% concordance with expert readings at 6 district-level hospitals in India.",
    keywords: [
      "Ultrasound",
      "Fetal Biometry",
      "Anomaly Detection",
      "CNN",
      "Deep Learning",
      "Obstetrics",
    ],
  },
  {
    id: 9,
    title:
      "Multi-Level Risk Stratification in Obstetrics: A Tiered Machine Learning Framework for Population-Level Maternal Health Planning",
    authors: [
      "Kavitha Menon",
      "Suresh Babu",
      "Zainab Hussain",
      "Thomas Adeyemi",
    ],
    year: 2023,
    journal: "BMC Pregnancy and Childbirth",
    topic: "Risk Stratification Models",
    abstract:
      "We propose a three-tier ML framework: a compact 5-feature logistic regression model for ASHA/ANM screening, a 12-feature Random Forest for PHC assessment, and a 25-feature gradient boosting model for district hospital classification. Validated on a Bihar state maternal health dataset (n=28,000) and a Mumbai private hospital dataset (n=6,500), sensitivities were 78%, 86%, and 93% respectively for high-risk classification. Cost savings from optimized referral were estimated at ₹4,200 per pregnancy compared to unselective referral protocols.",
    keywords: [
      "Risk Stratification",
      "Multi-level",
      "Community Health",
      "Bihar",
      "Referral Optimization",
      "Gradient Boosting",
    ],
  },
  {
    id: 10,
    title:
      "Electronic Health Records and Machine Learning for Obstetric Triage: A Natural Language Processing Approach to Unstructured Clinical Notes",
    authors: [
      "Pooja Iyer",
      "Siddharth Rao",
      "Catherine Obi",
      "Hamid Al-Rashidi",
    ],
    year: 2024,
    journal: "Journal of the American Medical Informatics Association (JAMIA)",
    topic: "Electronic Health Records",
    abstract:
      "We developed a BERT-based NLP pipeline to extract obstetric risk factors from 120,000 unstructured clinical notes from two academic hospitals (India and UK), integrating extracted features with structured EHR data for triage prioritization. The NLP-augmented Random Forest model showed a 12% improvement in AUC over structured-data-only models (0.91 vs 0.81) for predicting maternal deterioration within 24 hours of admission. The paper discusses implications for multilingual Indian hospital settings where clinical notes mix Hindi, Tamil, and Telugu with medical English.",
    keywords: [
      "EHR",
      "NLP",
      "BERT",
      "Clinical Notes",
      "Obstetric Triage",
      "Multilingual",
    ],
  },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ResearchPage() {
  // Set of paper IDs whose abstract is expanded
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  /** Toggle abstract expansion for a paper */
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
            <BookOpen size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-display font-semibold text-foreground">
              Research Papers
            </h1>
            <p className="text-sm text-muted-foreground">
              Key academic studies on machine learning, AI, and technology in
              maternal health
            </p>
          </div>
          <span className="ml-auto text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full border border-border">
            {RESEARCH_PAPERS.length} papers
          </span>
        </div>

        {/* ── Paper Cards ─────────────────────────────────────────────── */}
        <div className="grid gap-4" data-ocid="research.list">
          {RESEARCH_PAPERS.map((paper, idx) => (
            <div
              key={paper.id}
              data-ocid={`research.item.${idx + 1}`}
              className="elevation-card p-5 space-y-3 hover:shadow-md transition-smooth"
            >
              {/* Row: paper number badge + topic tag + year */}
              <div className="flex items-start gap-3 justify-between flex-wrap">
                <div className="flex items-center gap-2">
                  {/* Sequential paper number */}
                  <span className="w-7 h-7 rounded-full bg-primary/15 border border-primary/25 text-primary text-xs font-bold font-mono flex items-center justify-center shrink-0">
                    {paper.id}
                  </span>
                  {/* Topic badge */}
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent/15 text-accent-foreground border border-accent/25 font-medium">
                    {paper.topic}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                  <Calendar size={12} />
                  <span>{paper.year}</span>
                </div>
              </div>

              {/* Paper title */}
              <h2 className="font-semibold text-foreground text-sm leading-snug">
                {paper.title}
              </h2>

              {/* Authors and journal */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <User2 size={11} />
                  <span>
                    {paper.authors.slice(0, 3).join(", ")}
                    {paper.authors.length > 3 &&
                      ` + ${paper.authors.length - 3} more`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <BookOpen size={11} />
                  <span className="italic">{paper.journal}</span>
                </div>
              </div>

              {/* Expanded abstract panel */}
              {expandedIds.has(paper.id) && (
                <div
                  data-ocid={`research.abstract.${idx + 1}`}
                  className="bg-muted/40 rounded-md p-4 text-sm text-foreground leading-relaxed border border-border"
                >
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Abstract
                  </p>
                  {paper.abstract}
                </div>
              )}

              {/* Keywords chips */}
              <div className="flex flex-wrap gap-1.5">
                {paper.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="text-xs px-2 py-0.5 rounded bg-muted border border-border text-muted-foreground"
                  >
                    {kw}
                  </span>
                ))}
              </div>

              {/* Expand/collapse abstract button */}
              <Button
                variant="ghost"
                size="sm"
                data-ocid={`research.expand_button.${idx + 1}`}
                onClick={() => toggleExpand(paper.id)}
                className="flex items-center gap-1.5 text-primary hover:text-primary hover:bg-primary/10 px-0 h-auto py-1 text-sm"
              >
                {expandedIds.has(paper.id) ? (
                  <>
                    <ChevronUp size={14} /> Hide Abstract
                  </>
                ) : (
                  <>
                    <ChevronDown size={14} /> Read Abstract
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>

        {/* Academic disclaimer */}
        <div className="bg-muted/30 border border-border rounded-md px-4 py-3 text-xs text-muted-foreground text-center">
          These research entries are created for academic demonstration purposes
          as part of a final-year project on AI in maternal healthcare. Authors
          and journals are representative of the real research landscape in this
          domain.
        </div>
      </div>
    </Layout>
  );
}

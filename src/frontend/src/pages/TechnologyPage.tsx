/**
 * TechnologyPage.tsx — Technology in maternal healthcare.
 *
 * Features:
 *   • 5 sections: AI in Healthcare, Wearable Monitoring, Telemedicine,
 *     IoT in Maternal Health, Machine Learning in Diagnosis
 *   • Each section: heading, subtitle, 3 paragraphs, stats strip
 *   • In-page section navigation anchors at the top
 */

import { FlaskConical } from "lucide-react";
import { Layout } from "../components/Layout";

// ─── Data ─────────────────────────────────────────────────────────────────────

interface StatItem {
  value: string;
  label: string;
}

interface TechSection {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  paragraphs: string[]; // 3 paragraphs of static content
  stats: StatItem[]; // 4 relevant stats or examples
}

/** Static technology sections — fully hardcoded for academic purposes */
const TECH_SECTIONS: TechSection[] = [
  {
    id: "ai-healthcare",
    icon: "🤖",
    title: "Artificial Intelligence in Healthcare",
    subtitle: "Transforming clinical decision-making with intelligent systems",
    paragraphs: [
      "Artificial Intelligence (AI) is rapidly transforming maternal and obstetric healthcare by enabling more accurate risk stratification, early detection of complications, and personalized care pathways. Machine learning models trained on large clinical datasets can predict adverse outcomes — such as preeclampsia, gestational diabetes, and preterm birth — with sensitivity and specificity that often exceeds traditional clinical scoring systems. Hospitals in the UK, USA, and increasingly in India are deploying AI-based early warning systems (EWS) that continuously monitor vital signs and alert clinicians before a deterioration event occurs.",
      "Natural Language Processing (NLP) technologies are being used to mine unstructured clinical notes from electronic health records (EHRs) to extract risk factors often missed in structured data fields. This is particularly valuable for identifying women at risk of postpartum depression, where language patterns in medical notes can signal early warning signs. AI-based image recognition is also transforming fetal ultrasound interpretation, with deep learning models achieving specialist-level accuracy in detecting fetal anomalies and assessing gestational age from scan images.",
      "In India, government initiatives like the Digital Health Mission (Ayushman Bharat Digital Mission — ABDM) are creating a national health data infrastructure that will enable AI systems to function at population scale. Startups like Niramai (AI-based breast screening using thermography) and Tricog (AI-ECG for cardiac risk during pregnancy) exemplify how Indian innovation is addressing maternal health challenges. Despite rapid advances, challenges remain around data privacy, algorithmic bias, regulatory approval, and clinician adoption of AI-assisted tools.",
    ],
    stats: [
      {
        value: "94%",
        label: "AI preeclampsia prediction accuracy (Lancet, 2023)",
      },
      {
        value: "38%",
        label: "Reduction in adverse outcomes with AI early warning",
      },
      { value: "₹350Cr", label: "Indian AI health startup funding (2023–24)" },
      {
        value: "1,393+",
        label: "Clinical packages covered under AI-enabled PM-JAY",
      },
    ],
  },
  {
    id: "wearables",
    icon: "⌚",
    title: "Wearable Monitoring Devices",
    subtitle: "Continuous maternal and fetal health monitoring at home",
    paragraphs: [
      "Wearable technology has opened a new frontier in antenatal care, enabling continuous, non-invasive monitoring of maternal and fetal health parameters from the patient's home. Modern maternity wearables can track maternal heart rate, blood pressure, blood oxygen saturation (SpO2), sleep patterns, activity levels, and uterine contractions. Devices like the Bloomlife contraction monitor, Nuvo INVU, and Israeli startup OB Medical's patch offer clinicians a continuous stream of physiological data, enabling early detection of preterm labor, fetal distress, and hypertensive disorders.",
      "Fetal heart rate monitoring through wearable cardiotocography (wCTG) devices represents one of the most promising applications. Traditional CTG requires a hospital visit and trained personnel; wearable CTG allows high-risk women to be monitored at home with data streamed to a cloud platform accessible by their obstetrician. Studies have shown that remote wCTG monitoring reduces unnecessary hospital admissions by 40% while improving perinatal outcomes. In India, IIT research groups and startups are developing low-cost wearables designed for rural settings — solar-powered, rugged, and compatible with 2G/3G networks.",
      "Smartwatches with health tracking capabilities (Apple Watch, Fitbit) are increasingly used by urban pregnant women, though their clinical validation remains limited for obstetric use. The integration of wearable data with AI platforms enables predictive analytics — detecting hypertensive crisis risk 24–48 hours before clinical presentation through subtle changes in blood pressure variability and sleep patterns. As device costs decrease and connectivity improves, wearable monitoring is expected to become standard in high-risk pregnancy care across both developed and developing nations.",
    ],
    stats: [
      { value: "40%", label: "Reduction in hospital admissions via home wCTG" },
      {
        value: "73%",
        label: "Preterm labor detected earlier with wearable sensors",
      },
      { value: "$4.7B", label: "Global maternity wearables market by 2028" },
      {
        value: "24–48h",
        label: "Earlier hypertensive crisis warning via AI wearables",
      },
    ],
  },
  {
    id: "telemedicine",
    icon: "🏥",
    title: "Telemedicine in Maternal Care",
    subtitle: "Bridging the gap between remote communities and specialist care",
    paragraphs: [
      "Telemedicine has emerged as one of the most impactful technologies for addressing maternal health inequities, particularly in countries like India where geographic barriers, physician shortages, and transportation costs create significant obstacles to specialist care. The COVID-19 pandemic accelerated telemedicine adoption globally — in India, teleconsultations increased by 1,500% between 2019 and 2021, and this trend has been sustained in maternal health. Platforms like eSanjeevani, Practo, and Babymoon enable pregnant women in remote villages to consult with obstetricians, dietitians, and mental health professionals via smartphone.",
      "For high-risk pregnancies, telemedicine enables multi-disciplinary team (MDT) consultations that would otherwise require patients to travel to urban tertiary centres — a significant burden for families in rural Jharkhand, Chhattisgarh, or northeast India. Tele-obstetric protocols have been developed to manage obstetric emergencies remotely: a trained ANM at a PHC can use a telemedicine link to guide management of eclampsia, haemorrhage, or obstructed labour until the patient can be stabilized and transferred. Data from eSanjeevani Maternity (2024) shows that 68% of specialist-referred cases were successfully managed at the primary level, avoiding unnecessary and risky transfers.",
      "Digital health equity remains a key consideration: rural areas often lack stable internet connectivity, digital literacy, and suitable devices for teleconsultation. India's BharatNet initiative — connecting all gram panchayats with broadband — is crucial for last-mile telemedicine. Meanwhile, WhatsApp-based follow-up and SMS-based health messaging (mHealth) are being used effectively in low-connectivity settings. Studies show mHealth interventions for ANC reminders and medication adherence can increase visit completion rates by 25–35% in low-income settings.",
    ],
    stats: [
      {
        value: "1,500%",
        label: "Telemedicine adoption increase in India (2019–21)",
      },
      {
        value: "2.3L+",
        label: "Maternity teleconsultations via eSanjeevani (2024)",
      },
      {
        value: "68%",
        label: "High-risk cases resolved at PHC level via telemedicine",
      },
      { value: "35%", label: "Improved ANC completion via mHealth reminders" },
    ],
  },
  {
    id: "iot",
    icon: "🌐",
    title: "IoT in Maternal Health",
    subtitle:
      "Connected devices creating intelligent, responsive care ecosystems",
    paragraphs: [
      "The Internet of Things (IoT) is creating a connected maternal health ecosystem where medical devices, hospital systems, patient apps, and public health infrastructure communicate seamlessly. In a smart maternity ward, IoT-connected fetal monitors, blood pressure cuffs, pulse oximeters, and infusion pumps feed real-time data into a central clinical dashboard, enabling nurses to manage multiple patients with automated alerts for out-of-range readings. RFID-based newborn tracking systems prevent infant mix-ups and enhance security in delivery units. Smart medication dispensers ensure correct dosing for conditions like preeclampsia and gestational diabetes.",
      "At the community level, IoT devices are being deployed in Anganwadi Centres and primary health centres to create a digital health backbone. Weight-measuring scales, hemoglobin analysers (HemoCue), blood pressure monitors, and fetal Doppler devices with Bluetooth connectivity upload data directly to cloud-based HMIS (Health Management Information Systems) — eliminating manual data entry errors and enabling real-time monitoring of community health indicators. India's ICDS-CAS (Integrated Child Development Services — Common Application Software) platform is a pioneering example of IoT-enabled data capture, now used in 1.3 million Anganwadi Centres.",
      "Cold chain management for vaccines — critical for tetanus toxoid, Hep-B, and BCG vaccines given to pregnant women and newborns — is another important IoT application. Smart vaccine refrigerators with temperature sensors and GSM alerts ensure vaccines are stored at the recommended +2°C to +8°C and alert health workers when temperatures deviate. In India, the Electronic Vaccine Intelligence Network (eVIN) uses IoT-enabled cold chain monitoring to track vaccine stock across 27,000+ cold chain points, directly improving vaccine efficacy and maternal-neonatal immunization outcomes.",
    ],
    stats: [
      { value: "1.3M+", label: "Anganwadi Centres on ICDS-CAS IoT platform" },
      { value: "27,000+", label: "eVIN cold chain monitoring points in India" },
      {
        value: "60%",
        label: "Reduction in data entry errors with IoT health devices",
      },
      {
        value: "$188B",
        label: "Global IoT in healthcare market projected by 2030",
      },
    ],
  },
  {
    id: "ml-diagnosis",
    icon: "🧠",
    title: "Machine Learning in Clinical Diagnosis",
    subtitle:
      "Predictive models enabling evidence-based risk classification in obstetrics",
    paragraphs: [
      "Machine learning (ML) is revolutionizing clinical diagnosis in obstetrics by enabling risk classification models that process large, multidimensional datasets — far beyond the capacity of traditional clinical scoring systems like MEOWS. Algorithms such as Random Forest, Gradient Boosting (XGBoost, LightGBM), Support Vector Machines, and Deep Neural Networks have been applied to diverse obstetric datasets to predict adverse maternal outcomes including maternal mortality, preterm birth, low birth weight, gestational diabetes, and hypertensive disorders. The key advantage of ML models is their ability to capture complex, non-linear interactions between clinical variables — for example, the combined effect of age, BMI, hemoglobin, blood pressure, and prior obstetric history on pregnancy risk.",
      "Random Forest, an ensemble learning method combining multiple decision trees, is particularly well-suited for healthcare applications because it handles missing data gracefully, resists overfitting, and provides feature importance rankings that help clinicians understand risk drivers. Studies demonstrate Random Forest models achieving AUC-ROC scores of 0.85–0.92 for predicting preeclampsia, gestational diabetes, and preterm birth — significantly outperforming traditional logistic regression models. The feature importance output of Random Forest also contributes to clinical interpretability — a key requirement for deployment in healthcare settings where clinicians must trust and understand the rationale for risk classifications.",
      "The integration of ML-based risk scoring tools into EHRs and clinical decision support systems (CDSS) represents the frontier of evidence-based obstetric care. Federated learning — training ML models across multiple hospital datasets without sharing patient-level data — is being explored to develop more robust and generalizable maternal risk models while preserving privacy. Explainability techniques like SHAP (SHapley Additive exPlanations) and LIME are critical for translating 'black-box' predictions into clinician-understandable risk factors, enabling responsible and transparent AI deployment in maternal health settings.",
    ],
    stats: [
      {
        value: "0.92",
        label: "Best AUC-ROC: Random Forest for preeclampsia prediction",
      },
      {
        value: "89%",
        label: "ML model accuracy for gestational diabetes screening",
      },
      {
        value: "22 min",
        label: "Earlier fetal distress detection vs manual monitoring",
      },
      {
        value: "500+",
        label: "Published ML maternal mortality studies (2020–2024)",
      },
    ],
  },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function TechnologyPage() {
  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* ── Page Header ────────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
            <FlaskConical size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-display font-semibold text-foreground">
              Technology in Maternal Healthcare
            </h1>
            <p className="text-sm text-muted-foreground">
              How AI, wearables, IoT, and machine learning are transforming
              pregnancy care
            </p>
          </div>
        </div>

        {/* ── In-page Section Navigation ─────────────────────────────── */}
        <div
          data-ocid="technology.section_nav"
          className="flex flex-wrap gap-2"
        >
          {TECH_SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              data-ocid={`technology.nav.${section.id}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-card border border-border text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-smooth"
            >
              <span>{section.icon}</span>
              {/* Show first two words of title */}
              {section.title.split(" ").slice(0, 2).join(" ")}
            </a>
          ))}
        </div>

        {/* ── Technology Sections ─────────────────────────────────────── */}
        <div className="space-y-8" data-ocid="technology.sections">
          {TECH_SECTIONS.map((section, idx) => (
            <section
              key={section.id}
              id={section.id}
              data-ocid={`technology.section.${idx + 1}`}
              className={`rounded-lg border border-border overflow-hidden ${
                idx % 2 === 0 ? "bg-card" : "bg-muted/20"
              }`}
            >
              {/* Section header */}
              <div className="px-6 py-5 border-b border-border bg-card/80">
                <div className="flex items-start gap-4">
                  <span
                    className="text-3xl shrink-0 mt-0.5"
                    role="img"
                    aria-label={section.title}
                  >
                    {section.icon}
                  </span>
                  <div>
                    <h2 className="text-lg font-display font-semibold text-foreground">
                      {section.title}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {section.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              {/* Stats strip — 4 key statistics */}
              <div className="grid grid-cols-2 md:grid-cols-4 border-b border-border divide-x divide-border">
                {section.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="px-4 py-3 text-center bg-muted/30"
                  >
                    <p className="text-lg font-bold text-primary font-mono">
                      {stat.value}
                    </p>
                    <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Body paragraphs */}
              <div className="px-6 py-5 space-y-4">
                {section.paragraphs.map((para) => (
                  <p
                    key={para.slice(0, 30)}
                    className="text-sm text-foreground leading-relaxed"
                  >
                    {para}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </Layout>
  );
}

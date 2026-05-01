/**
 * SchemesPage.tsx — Indian government maternal health schemes.
 *
 * Features:
 *   • 5 hardcoded schemes: JSY, PMMVY, JSSK, RSBY/PM-JAY, Poshan Abhiyaan
 *   • Accordion-style expandable cards
 *   • Each scheme: name, launch year, ministry, objective,
 *     eligibility, benefits, how to apply, official website
 */

import { Building2, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Layout } from "../components/Layout";

// ─── Data ─────────────────────────────────────────────────────────────────────

interface Scheme {
  id: string;
  name: string; // Short acronym shown in badge
  fullName: string; // Full scheme name
  launchYear: number;
  ministry: string;
  objective: string;
  eligibility: string[];
  benefits: string[];
  howToApply: string[];
  website?: string;
}

/** All five major Indian government maternal health schemes — static data */
const SCHEMES: Scheme[] = [
  {
    id: "jsy",
    name: "JSY",
    fullName: "Janani Suraksha Yojana",
    launchYear: 2005,
    ministry: "Ministry of Health & Family Welfare",
    objective:
      "Janani Suraksha Yojana (JSY) is a centrally sponsored cash transfer scheme aimed at reducing maternal and infant mortality by promoting institutional deliveries among poor pregnant women. It provides conditional cash assistance to incentivize hospital deliveries and is implemented through ASHA workers.",
    eligibility: [
      "Below poverty line (BPL) pregnant women aged 19 years and above",
      "Up to 2 live births (all births eligible in 10 Low-Performing States: UP, Bihar, Rajasthan, MP, Jharkhand, Odisha, Chhattisgarh, Uttarakhand, Assam, J&K)",
      "Delivery must be conducted at a government or accredited private health facility",
      "Registration with an ASHA worker or ANM required before delivery",
    ],
    benefits: [
      "Rural BPL (Low-Performing States): ₹1,400 cash per delivery",
      "Rural BPL (High-Performing States): ₹700 cash per delivery",
      "Urban BPL: ₹1,000 cash per delivery",
      "ASHA incentive: ₹300–600 per facilitated institutional delivery",
      "Free delivery at all government health facilities",
      "Free medicines, blood transfusion, and lab tests during delivery",
    ],
    howToApply: [
      "Register with the nearest Anganwadi Centre or ASHA worker during first trimester",
      "Obtain a JSY card or MCH (Mother and Child Health) card at PHC/CHC",
      "Present the JSY card at the health facility on the day of delivery",
      "Cash is directly transferred to the beneficiary's bank account post-delivery",
      "Contact district CMO office or state NHM helpline for any grievances",
    ],
    website: "https://nhm.gov.in/index4.php?lang=1&level=0&linkid=62&lid=221",
  },
  {
    id: "pmmvy",
    name: "PMMVY",
    fullName: "Pradhan Mantri Matru Vandana Yojana",
    launchYear: 2017,
    ministry: "Ministry of Women & Child Development",
    objective:
      "PMMVY is a Direct Benefit Transfer (DBT) scheme providing partial wage compensation to women for their first live birth. It aims to improve health-seeking behaviour, promote early pregnancy registration, and ensure adequate rest and nutrition during and after delivery. From 2022, it also covers the second child if the child is a girl.",
    eligibility: [
      "All pregnant women and lactating mothers for their first child (second child if girl — since April 2022)",
      "Age 19 years and above",
      "Pregnancy registered on or after 1st January 2017",
      "Government employees already availing paid maternity benefits are excluded",
    ],
    benefits: [
      "1st installment: ₹3,000 on early registration of pregnancy (first trimester)",
      "2nd installment: ₹2,000 after at least one ANC visit (≥6 months pregnant)",
      "3rd installment: ₹2,000 after child birth registration and first vaccination",
      "Total benefit: ₹5,000 (combinable with JSY benefit for net ~₹6,000)",
      "All payments via Direct Benefit Transfer (DBT) to bank account",
    ],
    howToApply: [
      "Register at nearest Anganwadi Centre, PHC, CHC, or government hospital",
      "Fill Form 1A (first installment) with pregnancy registration proof and bank details",
      "Fill Form 1B (second installment) with MCP card showing ANC visit record",
      "Fill Form 1C (third installment) with birth certificate and child immunization card",
      "Can also register online at pmmvy.wcd.gov.in",
    ],
    website: "https://pmmvy.wcd.gov.in",
  },
  {
    id: "jssk",
    name: "JSSK",
    fullName: "Janani Shishu Suraksha Karyakaram",
    launchYear: 2011,
    ministry: "Ministry of Health & Family Welfare",
    objective:
      "JSSK entitles all pregnant women delivering in public health institutions to completely free and cashless services. It eliminates out-of-pocket expenditure at government facilities and extends similar benefits to sick newborns up to 30 days of age. Unlike JSY, JSSK is a universal entitlement — there is no BPL restriction.",
    eligibility: [
      "All pregnant women delivering at government health institutions — universal coverage, no income/caste restriction",
      "Sick newborns up to 30 days of age treated at government health facilities",
      "No application required — entitlements are automatic at any government facility",
    ],
    benefits: [
      "Free and cashless normal delivery and C-section at all government health facilities",
      "Free drugs and consumables during delivery",
      "Free diagnostic services (blood tests, ultrasound) related to delivery",
      "Free blood transfusion when required during delivery",
      "Free diet during hospitalization (3 days for normal delivery, 7 days for C-section)",
      "Free transport: home → facility, between facilities, and drop-back after delivery",
      "Free treatment for sick newborns up to 30 days of age",
    ],
    howToApply: [
      "No formal application needed — entitlements are automatic at any government hospital",
      "Visit the nearest government hospital, PHC, CHC, or district hospital for delivery",
      "Carry your pregnancy ANC card (MCP card) for identification",
      "If any informal payment is demanded at a government facility, report to district CMO",
    ],
    website: "https://nhm.gov.in",
  },
  {
    id: "rsby",
    name: "PM-JAY",
    fullName: "Rashtriya Swasthya Bima Yojana / Ayushman Bharat PM-JAY",
    launchYear: 2008,
    ministry:
      "Ministry of Health & Family Welfare (originally Ministry of Labour)",
    objective:
      "RSBY was India's first national health insurance scheme for BPL families, later merged into Ayushman Bharat — Pradhan Mantri Jan Arogya Yojana (PM-JAY). PM-JAY now covers the bottom 40% economically vulnerable families, providing cashless health coverage up to ₹5 lakh per family per year at empanelled public and private hospitals, including for obstetric emergencies and maternity care.",
    eligibility: [
      "Bottom 40% economically vulnerable families per SECC (Socio-Economic Caste Census) database",
      "BPL unorganized workers and their families enrolled under legacy RSBY",
      "No restriction on family size, age, or number of claims",
      "Pre-existing conditions covered from day one",
    ],
    benefits: [
      "Cashless inpatient hospitalisation up to ₹5 lakh per family per year",
      "Coverage for maternity complications, C-section, and obstetric emergencies",
      "Pre-hospitalization (3 days) and post-hospitalization (15 days) expenses covered",
      "Over 1,393 medical and surgical treatment packages covered",
      "Portability across all empanelled hospitals in any state of India",
    ],
    howToApply: [
      "Check eligibility at pmjay.gov.in or call national helpline 14555",
      "Visit nearest Common Service Centre (CSC) with Aadhaar card for eKYC verification",
      "Receive Ayushman Card (Golden Card) after successful registration",
      "Use Ayushman Card at any PMJAY-empanelled hospital for cashless treatment",
      "Search empanelled hospitals at hospitals.pmjay.gov.in",
    ],
    website: "https://pmjay.gov.in",
  },
  {
    id: "poshan",
    name: "Poshan",
    fullName: "Poshan Abhiyaan (National Nutrition Mission)",
    launchYear: 2018,
    ministry: "Ministry of Women & Child Development",
    objective:
      "Poshan Abhiyaan (POSHAN = PM's Overarching Scheme for Holistic Nutrition) is India's flagship nutrition programme. It aims to reduce stunting, wasting, anemia, and low birth weight by ensuring nutritional support to pregnant women, lactating mothers, adolescent girls, and children under 6. It uses technology (ICDS-CAS app), community-based events, and convergence across 13 ministries.",
    eligibility: [
      "All pregnant women and lactating mothers (universal eligibility)",
      "Children aged 0–6 years enrolled at Anganwadi Centres",
      "Adolescent girls aged 14–18 years",
      "No income restriction — services available to all at Anganwadi Centres",
    ],
    benefits: [
      "Supplementary nutrition: hot cooked meal or take-home rations from Anganwadi Centre",
      "IFA (Iron and Folic Acid) supplementation throughout pregnancy and postpartum",
      "Regular growth monitoring: height and weight tracking via ICDS-CAS app",
      "Health and nutrition education sessions (SBCC — Social Behaviour Change Communication)",
      "Deworming (Albendazole) for pregnant women and children",
      "Poshan Maah (September): community nutrition awareness events across India",
      "Linkage with Swachh Bharat, Ayushman Bharat, and JSSK programs",
    ],
    howToApply: [
      "Visit nearest Anganwadi Centre (AWC) and register with the Anganwadi Worker (AWW)",
      "Pregnant women should register immediately after confirming pregnancy",
      "Bring Aadhaar card for enrollment in the ICDS-CAS digital tracking system",
      "Regular attendance at AWC ensures continued nutrition, health, and education services",
      "Contact Block CDPO (Child Development Project Officer) for more information",
    ],
    website: "https://poshanabhiyaan.gov.in",
  },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SchemesPage() {
  // Currently expanded scheme ID (one open at a time)
  const [expandedId, setExpandedId] = useState<string | null>("jsy");

  const toggle = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* ── Page Header ────────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Building2 size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-display font-semibold text-foreground">
              Government Maternal Health Schemes
            </h1>
            <p className="text-sm text-muted-foreground">
              Key Indian government programmes supporting pregnant women and new
              mothers
            </p>
          </div>
        </div>

        {/* Info banner */}
        <div className="bg-primary/10 border border-primary/20 rounded-md px-4 py-3 text-sm text-foreground">
          <strong className="text-primary">Note:</strong> All schemes listed
          here are real Indian government initiatives. Eligibility and benefits
          may vary by state. Contact your nearest Anganwadi Centre, PHC, or
          district health office for current details.
        </div>

        {/* ── Scheme Accordion Cards ──────────────────────────────────── */}
        <div className="space-y-3" data-ocid="schemes.list">
          {SCHEMES.map((scheme, idx) => (
            <div
              key={scheme.id}
              data-ocid={`schemes.item.${idx + 1}`}
              className="elevation-card overflow-hidden transition-smooth"
            >
              {/* Accordion header — click to expand/collapse */}
              <button
                type="button"
                data-ocid={`schemes.toggle.${idx + 1}`}
                onClick={() => toggle(scheme.id)}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-muted/30 transition-smooth"
                aria-expanded={expandedId === scheme.id}
              >
                {/* Scheme acronym badge */}
                <span className="shrink-0 px-3 py-1.5 rounded-md bg-primary/15 text-primary text-sm font-bold font-mono border border-primary/25 min-w-[72px] text-center">
                  {scheme.name}
                </span>

                {/* Scheme title and metadata */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm truncate">
                    {scheme.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {scheme.ministry} &bull; Since {scheme.launchYear}
                  </p>
                </div>

                {/* Expand/collapse chevron */}
                <div className="shrink-0 text-muted-foreground">
                  {expandedId === scheme.id ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </div>
              </button>

              {/* Expanded content panel */}
              {expandedId === scheme.id && (
                <div className="border-t border-border px-5 pb-5 space-y-4 bg-muted/20">
                  {/* Objective */}
                  <div className="pt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                      Objective
                    </h3>
                    <p className="text-sm text-foreground leading-relaxed">
                      {scheme.objective}
                    </p>
                  </div>

                  {/* Eligibility and Benefits in 2-column grid */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <DetailList
                      title="Eligibility"
                      items={scheme.eligibility}
                    />
                    <DetailList
                      title="Key Benefits"
                      items={scheme.benefits}
                      accent
                    />
                  </div>

                  {/* How to Apply — numbered steps */}
                  <DetailList
                    title="How to Apply"
                    items={scheme.howToApply}
                    ordered
                  />

                  {/* Official website link */}
                  {scheme.website && (
                    <a
                      href={scheme.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ocid={`schemes.website_link.${idx + 1}`}
                      className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                    >
                      Official Website
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

// ─── Detail List Sub-component ────────────────────────────────────────────────

/**
 * Renders a labelled list of items with optional accent color and numbering.
 *
 * @param title   - section heading
 * @param items   - array of text items
 * @param accent  - use accent color for bullet dots
 * @param ordered - show numeric prefix instead of bullet dots
 */
function DetailList({
  title,
  items,
  accent = false,
  ordered = false,
}: {
  title: string;
  items: string[];
  accent?: boolean;
  ordered?: boolean;
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        {title}
      </h3>
      <ul className="space-y-1.5">
        {items.map((item, idx) => (
          <li
            key={item}
            className="flex items-start gap-2 text-sm text-foreground"
          >
            {/* Bullet dot or step number */}
            {ordered ? (
              <span className="text-muted-foreground font-mono text-xs shrink-0 mt-0.5 w-4">
                {idx + 1}.
              </span>
            ) : (
              <span
                className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                  accent ? "bg-accent" : "bg-primary"
                }`}
              />
            )}
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

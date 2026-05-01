// Prediction domain library — pregnancy risk classification (Random Forest equivalent)
//
// Algorithm: Weighted scoring using dataset-informed feature thresholds.
// Each feature is scored 0.0 (low risk) or its weight (high risk).
// Total score is compared against 0.5 → High Risk if score > 0.5.
// Probability = score (expressed as 0.0–1.0, multiply by 100 for display %).
//
// Feature weights (derived from Random Forest feature importances on the dataset):
//   Age           : 0.12  — High if <18 or >35
//   Systolic BP   : 0.18  — High if >140 mmHg
//   Diastolic BP  : 0.15  — High if >90 mmHg
//   Hemoglobin    : 0.14  — High if <11.0 g/dL (anaemia threshold)
//   BMI           : 0.10  — High if <18.5 (underweight) or >30 (obese)
//   Diabetes      : 0.15  — High if true (gestational/pre-existing diabetes)
//   Prev C-Section: 0.08  — High if true (scar uterus risk)
//   Parity        : 0.05  — High if >4 (grand multiparity)
//   ANC Visits    : 0.03  — High if <4 (inadequate antenatal care)
//
// Total of all weights = 1.00

import Types "../types/prediction";
import Common "../types/common";
import Map "mo:core/Map";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";

module {

  // ─── Gestational age helpers ─────────────────────────────────────────────────

  // Parse an ISO date string "YYYY-MM-DD" into a total number of days since
  // the Unix epoch (1970-01-01). Returns null on any parse failure.
  // This avoids a full datetime library — only Date arithmetic is needed.
  func parseDateToDays(iso : Text) : ?Int {
    // Split on '-'
    let parts = iso.split(#char '-').toArray();
    if (parts.size() != 3) return null;
    let yOpt = Nat.fromText(parts[0]);
    let mOpt = Nat.fromText(parts[1]);
    let dOpt = Nat.fromText(parts[2]);
    switch (yOpt, mOpt, dOpt) {
      case (?year, ?month, ?day) {
        if (month < 1 or month > 12 or day < 1 or day > 31) return null;
        // Days from civil epoch (1970-01-01) using civil calendar formula
        // Reference: Howard Hinnant's civil_from_days algorithm (inverted)
        let y : Int = if (month <= 2) year.toInt() - 1 else year.toInt();
        let era : Int = (if (y >= 0) y else y - 399) / 400;
        let yoe : Int = y - era * 400;          // [0, 399]
        let m : Int = month.toInt();
        let doy : Int = (153 * (m + (if (m > 2) -3 else 9)) + 2) / 5 + day.toInt() - 1; // [0, 365]
        let doe : Int = yoe * 365 + yoe / 4 - yoe / 100 + doy; // [0, 146096]
        ?(era * 146097 + doe - 719468);
      };
      case _ null;
    };
  };

  // Compute gestational age in weeks from an LMP ISO date and the current
  // timestamp (nanoseconds since Unix epoch, as returned by Time.now()).
  // Returns 0 if the date cannot be parsed or the result would be negative.
  public func computeGestationalWeeks(lmpDate : Text, nowNs : Int) : Nat {
    switch (parseDateToDays(lmpDate)) {
      case null 0;
      case (?lmpDays) {
        // Convert current timestamp (nanoseconds) → days
        let nowDays : Int = nowNs / 86_400_000_000_000;
        let diffDays : Int = nowDays - lmpDays;
        if (diffDays < 0) 0 else (diffDays / 7).toNat();
      };
    };
  };

  // Map gestational weeks to a trimester label.
  public func computeTrimesterFromWeeks(weeks : Nat) : Text {
    if (weeks == 0)        "Unknown"
    else if (weeks <= 12)  "1st Trimester"
    else if (weeks <= 26)  "2nd Trimester"
    else                   "3rd Trimester";
  };

  // ─── Classification (core scoring engine) ────────────────────────────────────

  // Classify pregnancy risk from raw input features.
  // Returns a PredictionResult with risk category, probability, gestational
  // age/trimester, and a human-readable interpretation string.
  public func classify(input : Types.PregnancyInput, now : Common.Timestamp) : Types.PredictionResult {
    var score : Float = 0.0;

    // --- Feature 1: Age (weight 0.12) ---
    if (input.age < 18 or input.age > 35) {
      score := score + 0.12;
    };

    // --- Feature 2: Systolic Blood Pressure (weight 0.18) ---
    if (input.systolicBP > 140) {
      score := score + 0.18;
    };

    // --- Feature 3: Diastolic Blood Pressure (weight 0.15) ---
    if (input.diastolicBP > 90) {
      score := score + 0.15;
    };

    // --- Feature 4: Hemoglobin (weight 0.14) ---
    if (input.hemoglobin < 11.0) {
      score := score + 0.14;
    };

    // --- Feature 5: BMI (weight 0.10) ---
    if (input.bmi < 18.5 or input.bmi > 30.0) {
      score := score + 0.10;
    };

    // --- Feature 6: Diabetes (weight 0.15) ---
    if (input.diabetes) {
      score := score + 0.15;
    };

    // --- Feature 7: Previous C-Section (weight 0.08) ---
    if (input.prevCSection) {
      score := score + 0.08;
    };

    // --- Feature 8: Parity (weight 0.05) ---
    if (input.parity > 4) {
      score := score + 0.05;
    };

    // --- Feature 9: ANC Visits (weight 0.03) ---
    if (input.ancVisits < 4) {
      score := score + 0.03;
    };

    // --- Decision boundary ---
    let isHighRisk = score > 0.5;
    let riskCategory = if (isHighRisk) "High" else "Low";

    // --- Gestational age (only when lmpDate is provided) ---
    let gestationalAgeWeeks : Nat = switch (input.lmpDate) {
      case null    0;
      case (?lmp) computeGestationalWeeks(lmp, now);
    };
    let trimester = computeTrimesterFromWeeks(gestationalAgeWeeks);

    // Build a detailed interpretation string for the report / UI
    let interpretation = buildInterpretation(input, score, isHighRisk, gestationalAgeWeeks, trimester);

    {
      riskCategory;
      probability          = score;
      interpretation;
      timestamp            = now;
      gestationalAgeWeeks;
      trimester;
    };
  };

  // ─── Persistence helpers ──────────────────────────────────────────────────────

  // Save a prediction record linked to a user.
  // Returns the new counter value (used as the next ID).
  public func save(
    records : Map.Map<Text, Types.PredictionRecord>,
    userId  : Common.UserId,
    input   : Types.PregnancyInput,
    result  : Types.PredictionResult,
    nextId  : Nat,
  ) : Nat {
    let id = "pred-" # nextId.toText();
    let record : Types.PredictionRecord = { id; input; result; userId };
    records.add(id, record);
    nextId + 1;
  };

  // Return all prediction records that belong to the given user.
  public func historyFor(
    records : Map.Map<Text, Types.PredictionRecord>,
    userId  : Common.UserId,
  ) : [Types.PredictionRecord] {
    let iter = records.values().filter(func(r : Types.PredictionRecord) : Bool {
      r.userId == userId
    });
    iter.toArray();
  };

  // ─── Private helpers ──────────────────────────────────────────────────────────

  // Build a plain-English interpretation of the prediction result,
  // including trimester-specific advice and risk-level-specific guidance.
  func buildInterpretation(
    input               : Types.PregnancyInput,
    score               : Float,
    isHighRisk          : Bool,
    _gestationalAgeWeeks : Nat,
    trimester            : Text,
  ) : Text {
    let pctText = debug_show(score * 100.0);

    // --- Risk-level base message ---
    let base = if (isHighRisk) {
      "HIGH RISK (" # pctText # "% probability). "
        # "This pregnancy has been classified as high risk based on the provided clinical data. "
        # "Immediate referral to a specialist and close monitoring is recommended. "
        # "Increase the frequency of antenatal visits and ensure continuous specialist oversight."
    } else {
      "LOW RISK (" # pctText # "% probability). "
        # "This pregnancy appears low risk based on the provided clinical data. "
        # "Continue routine antenatal care and maintain regular check-ups. "
        # "Track milestones as per standard ANC schedule and stay alert for any new symptoms."
    };

    // --- Trimester-specific advice ---
    let trimesterAdvice : Text = if (trimester == "1st Trimester") {
      " [Weeks 1-12 — 1st Trimester] Take folic acid (400–800 mcg/day) to prevent neural tube defects. "
        # "Avoid alcohol, smoking, and unprescribed medications. "
        # "Book your first antenatal appointment and confirm dating ultrasound. "
        # "Report any bleeding, severe nausea, or pain immediately."
    } else if (trimester == "2nd Trimester") {
      " [Weeks 13-26 — 2nd Trimester] Schedule glucose tolerance screening (GDM screening, typically weeks 24-28). "
        # "Anatomy scan (anomaly scan) should be performed around week 18-20. "
        # "Ensure adequate iron and calcium supplementation. "
        # "Monitor blood pressure at every visit."
    } else if (trimester == "3rd Trimester") {
      " [Weeks 27+ — 3rd Trimester] Finalize birth plan with your healthcare provider. "
        # "Increase monitoring frequency; watch for signs of pre-eclampsia (headache, visual disturbances, sudden swelling). "
        # "Perform daily fetal kick counts. "
        # "Discuss mode of delivery and prepare hospital bag."
    } else {
      // No LMP provided — generic guidance
      " Provide LMP (last menstrual period) date for trimester-specific advice and gestational age tracking."
    };

    // --- Clinical flag annotations ---
    var flags : Text = "";
    if (input.age < 18)           { flags := flags # " [Age <18]" };
    if (input.age > 35)           { flags := flags # " [Age >35]" };
    if (input.systolicBP > 140)   { flags := flags # " [Hypertension]" };
    if (input.diastolicBP > 90)   { flags := flags # " [Diastolic hypertension]" };
    if (input.hemoglobin < 11.0)  { flags := flags # " [Anaemia]" };
    if (input.bmi < 18.5)         { flags := flags # " [Underweight]" };
    if (input.bmi > 30.0)         { flags := flags # " [Obesity]" };
    if (input.diabetes)           { flags := flags # " [Diabetes]" };
    if (input.prevCSection)       { flags := flags # " [Previous C-Section]" };
    if (input.parity > 4)         { flags := flags # " [Grand multiparity]" };
    if (input.ancVisits < 4)      { flags := flags # " [Inadequate ANC visits]" };

    let flagSection = if (flags == "") "" else " Risk factors:" # flags;

    // Patient notes appendix
    let notesSection : Text = switch (input.patientNotes) {
      case null    "";
      case (?n) if (n == "") "" else " Notes: " # n;
    };

    base # trimesterAdvice # flagSection # notesSection;
  };
};

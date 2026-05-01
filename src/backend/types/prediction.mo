// Prediction domain types
import Common "common";

module {
  // Input features for pregnancy risk classification.
  // 9 core clinical parameters plus optional patient metadata and LMP date.
  // patientName, patientNotes are stored in the record for patient history.
  // lmpDate (ISO date string, e.g. "2024-10-15") enables gestational age computation.
  public type PregnancyInput = {
    age          : Nat;
    systolicBP   : Nat;
    diastolicBP  : Nat;
    hemoglobin   : Float;
    bmi          : Float;
    diabetes     : Bool;
    parity       : Nat;
    prevCSection : Bool;
    ancVisits    : Nat;
    // Optional patient metadata — stored persistently in history
    patientName  : ?Text;
    patientNotes : ?Text;
    // Optional LMP date for gestational age computation (ISO date: "YYYY-MM-DD")
    lmpDate      : ?Text;
  };

  // Classification output from the scoring engine.
  // gestationalAgeWeeks is 0 when lmpDate is absent or unparseable.
  // trimester is "Unknown" when gestational age cannot be determined.
  public type PredictionResult = {
    riskCategory         : Text;   // "High" or "Low"
    probability          : Float;  // 0.0 – 1.0
    interpretation       : Text;
    timestamp            : Common.Timestamp;
    gestationalAgeWeeks  : Nat;    // 0 = not available
    trimester            : Text;   // "1st Trimester" | "2nd Trimester" | "3rd Trimester" | "Unknown"
  };

  // Persisted prediction record linked to a user
  public type PredictionRecord = {
    id     : Text;
    input  : PregnancyInput;
    result : PredictionResult;
    userId : Common.UserId;
  };
};

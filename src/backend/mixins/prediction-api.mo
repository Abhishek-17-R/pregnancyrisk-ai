// Pregnancy risk prediction public API mixin
// Delegates classification and persistence to lib/prediction.mo.
// Uses lib/auth.mo to resolve session tokens when saving history.
//
// patientName and patientNotes are stored persistently inside PregnancyInput.
// lmpDate enables gestational age / trimester computation in the scoring engine.
import AuthTypes "../types/auth";
import PredTypes "../types/prediction";
import Common "../types/common";
import PredLib "../lib/prediction";
import AuthLib "../lib/auth";
import Map "mo:core/Map";
import Time "mo:core/Time";

// State injected from main.mo:
//   records    — map from prediction ID → PredictionRecord
//   sessions   — session map (shared with auth domain, read-only here)
//   nextPredId — mutable counter for generating unique record IDs
mixin (
  records    : Map.Map<Text, PredTypes.PredictionRecord>,
  sessions   : Map.Map<Text, AuthTypes.Session>,
  nextPredId : { var value : Nat },
) {
  // Classify pregnancy risk without saving (no auth required).
  // Useful for quick one-off predictions on the home page.
  // patientName, patientNotes, lmpDate are accepted and used in result/interpretation.
  public query func predict(
    patientName  : ?Text,
    patientNotes : ?Text,
    lmpDate      : ?Text,
    age          : Nat,
    systolicBP   : Nat,
    diastolicBP  : Nat,
    hemoglobin   : Float,
    bmi          : Float,
    diabetes     : Bool,
    parity       : Nat,
    prevCSection : Bool,
    ancVisits    : Nat,
  ) : async PredTypes.PredictionResult {
    let input : PredTypes.PregnancyInput = {
      age; systolicBP; diastolicBP; hemoglobin; bmi;
      diabetes; parity; prevCSection; ancVisits;
      patientName;
      patientNotes;
      lmpDate;
    };
    let now = Time.now();
    PredLib.classify(input, now);
  };

  // Classify and save the prediction for the authenticated user.
  // Requires a valid session token; returns #err if the token is invalid.
  // patientName, patientNotes, and lmpDate are stored in the record.
  public shared func savePrediction(
    token        : Common.SessionToken,
    patientName  : ?Text,
    patientNotes : ?Text,
    lmpDate      : ?Text,
    age          : Nat,
    systolicBP   : Nat,
    diastolicBP  : Nat,
    hemoglobin   : Float,
    bmi          : Float,
    diabetes     : Bool,
    parity       : Nat,
    prevCSection : Bool,
    ancVisits    : Nat,
  ) : async { #ok : PredTypes.PredictionRecord; #err : Text } {
    // Authenticate the caller via their session token
    switch (AuthLib.resolveUser(sessions, token)) {
      case null { #err("Invalid or expired session. Please log in again.") };
      case (?userId) {
        let input : PredTypes.PregnancyInput = {
          age; systolicBP; diastolicBP; hemoglobin; bmi;
          diabetes; parity; prevCSection; ancVisits;
          patientName;
          patientNotes;
          lmpDate;
        };
        let now = Time.now();
        let result = PredLib.classify(input, now);

        // Capture the current counter before save — this is the record's ID
        let savedId = nextPredId.value;
        // Persist the record and advance the counter
        nextPredId.value := PredLib.save(records, userId, input, result, savedId);

        // Retrieve the record we just saved so we can return it.
        let id = "pred-" # savedId.toText();
        switch (records.get(id)) {
          case null   { #err("Failed to save prediction record.") };
          case (?rec) { #ok(rec) };
        };
      };
    };
  };

  // Retrieve all past predictions for the authenticated user.
  // Returns an empty array (not an error) if no predictions have been saved yet.
  public query func getPredictionHistory(token : Common.SessionToken) : async { #ok : [PredTypes.PredictionRecord]; #err : Text } {
    switch (AuthLib.resolveUser(sessions, token)) {
      case null      { #err("Invalid or expired session. Please log in again.") };
      case (?userId) {
        #ok(PredLib.historyFor(records, userId));
      };
    };
  };
};

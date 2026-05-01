// Composition root — owns all state, delegates to mixins.
// No public methods here; all public API is in mixins/
import AuthTypes "types/auth";
import PredTypes "types/prediction";
import Map "mo:core/Map";
import AuthMixin "mixins/auth-api";
import PredMixin "mixins/prediction-api";



actor {
  // --- Auth state ---
  // users: identifier (lowercase email/phone) → User record
  let users    : Map.Map<Text, AuthTypes.User>    = Map.empty();
  // sessions: session token → Session record
  let sessions : Map.Map<Text, AuthTypes.Session> = Map.empty();
  // mutable counter object passed to auth mixin (currently reserved for future use)
  let nextUserId = { var value : Nat = 0 };

  // --- Prediction state ---
  // records: prediction ID → PredictionRecord
  let records : Map.Map<Text, PredTypes.PredictionRecord> = Map.empty();
  // mutable counter for generating unique prediction record IDs
  let nextPredId = { var value : Nat = 0 };

  // --- Mixin inclusion ---
  // Auth mixin provides: register, login, getProfile, logout
  include AuthMixin(users, sessions, nextUserId);
  // Prediction mixin provides: predict, savePrediction, getPredictionHistory
  include PredMixin(records, sessions, nextPredId);
};

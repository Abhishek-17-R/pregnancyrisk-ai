// Authentication public API mixin
// Delegates all logic to lib/auth.mo; owns no business logic.
import Types "../types/auth";
import Common "../types/common";
import AuthLib "../lib/auth";
import Map "mo:core/Map";
import Time "mo:core/Time";

// State injected from main.mo:
//   users      — map from identifier (lowercase) → User record
//   sessions   — map from session token → Session record
//   nextUserId — mutable counter object (reserved for future use)
mixin (
  users      : Map.Map<Text, Types.User>,
  sessions   : Map.Map<Text, Types.Session>,
  nextUserId : { var value : Nat },
) {
  // ─── Standard auth ────────────────────────────────────────────────────────────

  // Register a new account.
  // caller principal is used as the unique UserId so each Internet Identity
  // maps to exactly one account.
  // securityQuestion and securityAnswerHash are required for the forgot-password flow.
  public shared ({ caller }) func register(
    identifier         : Text,
    passwordHash       : Text,
    securityQuestion   : Text,
    securityAnswerHash : Text,
  ) : async Types.AuthResult {
    let now = Time.now();
    AuthLib.register(users, sessions, caller, identifier, passwordHash, securityQuestion, securityAnswerHash, now);
  };

  // Login with identifier + password hash.
  // Returns a fresh session token on success.
  public shared func login(identifier : Text, passwordHash : Text) : async Types.AuthResult {
    let now = Time.now();
    AuthLib.login(users, sessions, identifier, passwordHash, now);
  };

  // Get the profile of the currently authenticated user.
  // Returns null if the token is missing or has been invalidated.
  public query func getProfile(token : Common.SessionToken) : async ?Types.UserProfile {
    AuthLib.getProfile(users, sessions, token);
  };

  // Logout: invalidate the session token so it can no longer be used.
  public shared func logout(token : Common.SessionToken) : async () {
    AuthLib.logout(sessions, token);
  };

  // ─── Profile update ───────────────────────────────────────────────────────────

  // Update the profile fields for the authenticated user identified by session token.
  // Only the fields provided in the payload are changed; omitted fields stay as-is.
  // Returns the updated UserProfile on success, or an error message on failure.
  public shared func updateProfile(
    token   : Common.SessionToken,
    payload : Types.UpdateProfilePayload,
  ) : async Types.ProfileResult {
    AuthLib.updateProfile(users, sessions, token, payload);
  };

  // ─── Password reset via security question ─────────────────────────────────────

  // Return the security question for a given identifier.
  // The forgot-password screen calls this first so the user sees their question
  // before typing the answer.  Returns null if the identifier is not registered.
  public query func getSecurityQuestion(identifier : Text) : async ?Text {
    AuthLib.getSecurityQuestion(users, identifier);
  };

  // Reset password after verifying the security answer.
  // The frontend sends SHA-256 hashes for both the answer and the new password.
  // On success the user receives a fresh session token so they are logged in
  // immediately — no extra login step needed.
  public shared func resetPasswordWithSecurityAnswer(
    identifier         : Text,
    securityAnswerHash : Text,
    newPasswordHash    : Text,
  ) : async Types.AuthResult {
    let now = Time.now();
    AuthLib.resetPasswordWithSecurityAnswer(users, sessions, identifier, securityAnswerHash, newPasswordHash, now);
  };
};

// Authentication domain types
import Common "common";

module {
  // Stored user account with hashed password and security question for password reset.
  // Optional profile fields are null until the user fills them in from the settings page.
  public type User = {
    id                  : Common.UserId;
    identifier          : Text;           // email or phone string (lowercased)
    passwordHash        : Text;           // SHA-256 hash from frontend
    createdAt           : Common.Timestamp;
    securityQuestion    : Text;           // e.g. "What was the name of your first pet?"
    securityAnswerHash  : Text;           // SHA-256 hash of the answer (from frontend)
    // Optional profile fields — all null on initial registration
    name                : ?Text;
    username            : ?Text;
    phone               : ?Text;
    dateOfBirth         : ?Text;          // ISO date string e.g. "1995-08-21"
    pregnancyMonth      : ?Nat;           // 1–9, set by the user in settings
    profileImageUrl     : ?Text;          // URL from object-storage or external source
  };

  // Public profile returned to the client (no password hash, no answer hash).
  // securityQuestion is included so the UI can display it on the forgot-password screen.
  // All optional profile fields are included so the settings page can render them.
  public type UserProfile = {
    id               : Common.UserId;
    identifier       : Text;
    createdAt        : Common.Timestamp;
    securityQuestion : Text;
    name             : ?Text;
    username         : ?Text;
    phone            : ?Text;
    dateOfBirth      : ?Text;
    pregnancyMonth   : ?Nat;
    profileImageUrl  : ?Text;
  };

  // Payload for updating mutable profile fields.
  // All fields are optional — only the fields that are provided will be updated.
  public type UpdateProfilePayload = {
    name            : ?Text;
    username        : ?Text;
    phone           : ?Text;
    dateOfBirth     : ?Text;
    pregnancyMonth  : ?Nat;
    profileImageUrl : ?Text;
  };

  // Result variants for login / register / reset operations
  public type AuthResult = {
    #ok  : { token : Common.SessionToken; profile : UserProfile };
    #err : Text;
  };

  // Result for profile update operation
  public type ProfileResult = {
    #ok  : UserProfile;
    #err : Text;
  };

  // Active session record stored in the canister
  public type Session = {
    token     : Common.SessionToken;
    userId    : Common.UserId;
    createdAt : Common.Timestamp;
  };
};

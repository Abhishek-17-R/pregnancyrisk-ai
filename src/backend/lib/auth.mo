// Authentication domain library — stateless helpers
// Implements user registration, login, session management, and password reset via security question.
import Types "../types/auth";
import Common "../types/common";
import Map "mo:core/Map";
import Int "mo:core/Int";

module {
  // ─── Internal helpers ────────────────────────────────────────────────────────

  // Build a UserProfile from a full User record.
  // Strips the password hash and security answer hash — only the question is exposed.
  public func toProfile(user : Types.User) : Types.UserProfile {
    {
      id               = user.id;
      identifier       = user.identifier;
      createdAt        = user.createdAt;
      securityQuestion = user.securityQuestion;
      name             = user.name;
      username         = user.username;
      phone            = user.phone;
      dateOfBirth      = user.dateOfBirth;
      pregnancyMonth   = user.pregnancyMonth;
      profileImageUrl  = user.profileImageUrl;
    };
  };

  // ─── Public API ──────────────────────────────────────────────────────────────

  // Register a new user.
  // Accepts a security question and its pre-hashed answer (SHA-256 from frontend).
  // Returns #err if the identifier (email/phone) is already in use.
  // On success stores the user, creates a session and returns #ok with token + profile.
  public func register(
    users               : Map.Map<Text, Types.User>,
    sessions            : Map.Map<Text, Types.Session>,
    id                  : Common.UserId,
    identifier          : Text,
    passwordHash        : Text,
    securityQuestion    : Text,
    securityAnswerHash  : Text,
    now                 : Common.Timestamp,
  ) : Types.AuthResult {
    // Reject duplicate identifiers (case-insensitive by lowercasing)
    let normalised = identifier.toLower();
    if (users.containsKey(normalised)) {
      return #err("Identifier already registered. Please log in.");
    };

    // Create and persist the new user record (all optional profile fields start as null)
    let user : Types.User = {
      id;
      identifier          = normalised;
      passwordHash;
      createdAt           = now;
      securityQuestion;
      securityAnswerHash;
      name                = null;
      username            = null;
      phone               = null;
      dateOfBirth         = null;
      pregnancyMonth      = null;
      profileImageUrl     = null;
    };
    users.add(normalised, user);

    // Generate a unique session token from the principal and timestamp
    let token : Common.SessionToken = id.toText() # "-" # now.toText();
    let session : Types.Session = { token; userId = id; createdAt = now };
    sessions.add(token, session);

    #ok({ token; profile = toProfile(user) });
  };

  // Login with identifier + password hash.
  // Returns #err if the identifier is not found or the password does not match.
  public func login(
    users        : Map.Map<Text, Types.User>,
    sessions     : Map.Map<Text, Types.Session>,
    identifier   : Text,
    passwordHash : Text,
    now          : Common.Timestamp,
  ) : Types.AuthResult {
    let normalised = identifier.toLower();

    // Look up the user by identifier
    switch (users.get(normalised)) {
      case null { #err("No account found for that identifier.") };
      case (?user) {
        // Verify password hash
        if (user.passwordHash != passwordHash) {
          return #err("Incorrect password.");
        };

        // Create a fresh session token
        let token : Common.SessionToken = user.id.toText() # "-" # now.toText();
        let session : Types.Session = { token; userId = user.id; createdAt = now };
        sessions.add(token, session);

        #ok({ token; profile = toProfile(user) });
      };
    };
  };

  // Resolve session token → UserProfile.
  // Returns null if the token is not found (invalid or already logged out).
  public func getProfile(
    users    : Map.Map<Text, Types.User>,
    sessions : Map.Map<Text, Types.Session>,
    token    : Common.SessionToken,
  ) : ?Types.UserProfile {
    switch (sessions.get(token)) {
      case null { null };
      case (?session) {
        // Users are keyed by identifier; scan values to find by principal
        switch (users.values().find(func(u : Types.User) : Bool { u.id == session.userId })) {
          case null     { null };
          case (?user)  { ?toProfile(user) };
        };
      };
    };
  };

  // Invalidate a session token (logout).
  // No-op if the token is already absent.
  public func logout(
    sessions : Map.Map<Text, Types.Session>,
    token    : Common.SessionToken,
  ) {
    sessions.remove(token);
  };

  // Resolve session token → UserId.
  // Used internally by the prediction domain to authenticate requests.
  public func resolveUser(
    sessions : Map.Map<Text, Types.Session>,
    token    : Common.SessionToken,
  ) : ?Common.UserId {
    switch (sessions.get(token)) {
      case null    { null };
      case (?sess) { ?sess.userId };
    };
  };

  // ─── Profile update ──────────────────────────────────────────────────────────

  // Update the profile fields for the authenticated user identified by session token.
  // Only the fields present (non-null) in the payload are applied; missing fields
  // are left unchanged (i.e. a null field in the payload means "do not change").
  public func updateProfile(
    users    : Map.Map<Text, Types.User>,
    sessions : Map.Map<Text, Types.Session>,
    token    : Common.SessionToken,
    payload  : Types.UpdateProfilePayload,
  ) : Types.ProfileResult {
    // Resolve session → userId
    switch (sessions.get(token)) {
      case null { #err("Session not found. Please log in again.") };
      case (?session) {
        // Find the user record by userId (users keyed by identifier)
        switch (users.entries().find(func((_k, u) : (Text, Types.User)) : Bool { u.id == session.userId })) {
          case null { #err("User not found.") };
          case (?(key, user)) {
            // Apply only the fields that the caller explicitly provided
            let updated : Types.User = {
              user with
              name            = switch (payload.name)            { case (?v) ?v; case null user.name };
              username        = switch (payload.username)        { case (?v) ?v; case null user.username };
              phone           = switch (payload.phone)           { case (?v) ?v; case null user.phone };
              dateOfBirth     = switch (payload.dateOfBirth)     { case (?v) ?v; case null user.dateOfBirth };
              pregnancyMonth  = switch (payload.pregnancyMonth)  { case (?v) ?v; case null user.pregnancyMonth };
              profileImageUrl = switch (payload.profileImageUrl) { case (?v) ?v; case null user.profileImageUrl };
            };
            users.add(key, updated);
            #ok(toProfile(updated));
          };
        };
      };
    };
  };

  // ─── Password reset via security question ────────────────────────────────────

  // Return the security question for a given identifier.
  // The frontend shows this question before asking the user to type their answer.
  // Returns null if no account exists for that identifier.
  public func getSecurityQuestion(
    users      : Map.Map<Text, Types.User>,
    identifier : Text,
  ) : ?Text {
    let normalised = identifier.toLower();
    switch (users.get(normalised)) {
      case null       { null };
      case (?user)    { ?user.securityQuestion };
    };
  };

  // Reset a password after verifying the security answer hash.
  // Steps:
  //   1. Look up user by identifier.
  //   2. Compare the provided securityAnswerHash with the stored one.
  //   3. On match: update the passwordHash in place and return a new session.
  //   4. On mismatch: return #err so the frontend can show "Wrong answer".
  public func resetPasswordWithSecurityAnswer(
    users              : Map.Map<Text, Types.User>,
    sessions           : Map.Map<Text, Types.Session>,
    identifier         : Text,
    securityAnswerHash : Text,
    newPasswordHash    : Text,
    now                : Common.Timestamp,
  ) : Types.AuthResult {
    let normalised = identifier.toLower();

    switch (users.get(normalised)) {
      case null { #err("No account found for that identifier.") };
      case (?user) {
        // Verify the security answer hash
        if (user.securityAnswerHash != securityAnswerHash) {
          return #err("Security answer is incorrect. Please try again.");
        };

        // Update the user record with the new password hash
        let updated : Types.User = { user with passwordHash = newPasswordHash };
        users.add(normalised, updated);

        // Create a fresh session so the user is logged in immediately after reset
        let token : Common.SessionToken = user.id.toText() # "-reset-" # now.toText();
        let session : Types.Session = { token; userId = user.id; createdAt = now };
        sessions.add(token, session);

        #ok({ token; profile = toProfile(updated) });
      };
    };
  };
};

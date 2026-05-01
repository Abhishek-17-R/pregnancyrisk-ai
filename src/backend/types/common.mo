// Common cross-cutting types shared across all domains
module {
  // Unique user identifier (principal-based)
  public type UserId = Principal;

  // Timestamp in nanoseconds (Int from Time.now())
  public type Timestamp = Int;

  // Session token string returned on successful login
  public type SessionToken = Text;
};

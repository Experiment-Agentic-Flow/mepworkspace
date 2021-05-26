export interface AuthorizationClaims {
  // MEP claims
  role?: string[];
  CustomerId?: string;

  // TIDv4 claims  
  sub?: string;
  email?: string;
  given_name?: string;
  family_name?: string;
}

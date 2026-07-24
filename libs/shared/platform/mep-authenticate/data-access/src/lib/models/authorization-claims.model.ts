export interface AuthorizationClaims {
  // MEP claims
  role?: string[];
  mep_license_id?: string;
  CustomerId?: string;

  // TIDv4 claims
  sub?: string;
  email?: string;
  given_name?: string;
  family_name?: string;
}

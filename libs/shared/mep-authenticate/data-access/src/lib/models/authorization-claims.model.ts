export interface AuthorizationClaims {
  // MEP claims
  role?: string[];
  CustomerId?: string;

  // TIDv2 claims (soon to be deprecated)
  ['http://wso2.org/claims/uuid']?: string;
  ['http://wso2.org/claims/emailaddress']?: string;
  ['http://wso2.org/claims/firstname']?: string;
  ['http://wso2.org/claims/lastname']?: string;

  // TIDv4 claims  
  sub?: string;
  email?: string;
  given_name?: string;
  family_name?: string;
}

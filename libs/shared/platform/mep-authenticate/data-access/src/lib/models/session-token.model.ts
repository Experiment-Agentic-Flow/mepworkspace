export interface SessionToken {
  uuid: string;
  expires: string;
  accessToken: string;
  idToken?: string;
  name: string;
  email: string;
  roles: string[];
  jwt: string;
  licenseId: string;
  customerId: string;
}

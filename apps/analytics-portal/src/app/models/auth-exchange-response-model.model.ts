export class AuthExchangeResponseModel {
  uuid: string;
  expires: string;
  accessToken: string;
  idToken: string;
  name: string;
  email: string;
  roles: string[];
  jwt: string;
}

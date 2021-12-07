export abstract class MepAuthenticateDataAccessConfig {
  tpaasUrl: string;
  redirectUrl: string;
  clientIdQ: string;
  consumerKey: string;
  productId: string;
  logoutUrl: string;
  authenticationURI: string;
  authorizationURI: string;
  logRocketKey?: string;
}

export interface IEnvironment {
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly consumerKey: string;
  readonly productId: string;
  readonly production: boolean;
  readonly redirectUrl: string;
  readonly logoutUrl: string;
  readonly tpaasUrl: string;
  readonly clientIdQ: string;
  readonly region: 'NA' | 'EU';
  readonly type: 'dev' | 'stg' | 'prod';
  readonly myProfileUrl: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  authenticationURI = null;
  authorizationURI = null;
  consumerKey = null;
  clientIdQ = null;
  hvacShopURI = null;
  loggerURI = null;
  productId = null;
  logoutUrl = null;
  production = false;
  redirectUrl = null;
  showToasts = false;
  region = null;
  tpaasUrl = null;
  type = null;
  myProfileUrl = null;
}

export interface IEnvironment {
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly clientIdQ: string;
  readonly consumerKey: string;
  readonly hvacShopURI: string;
  readonly loggerURI: string;
  readonly productId: string;
  readonly production: boolean;
  readonly redirectUrl: string;
  readonly showToasts: boolean;
  readonly tpaasUrl: string;
  readonly type: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  authenticationURI = '';
  authorizationURI = '';
  clientIdQ = '';
  consumerKey = '';
  hvacShopURI = '';
  loggerURI = '';
  productId = '';
  production = false;
  redirectUrl = '';
  showToasts = false
  tpaasUrl = '';
  type = '';
}

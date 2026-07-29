import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';

export interface IEnvironment {
  readonly logoutUrl: string;
  readonly consumerKey: string;
  readonly productId: string;
  readonly production: boolean;
  readonly redirectUrl: string;
  readonly tpaasUrl: string;
  readonly clientIdQ: string;
  readonly region: 'NA' | 'EU';
  readonly type: 'dev' | 'stg' | 'prod';
  readonly regionLocales: LocalesRecord;
  readonly tradeServiceUrl: string;
  readonly myProfileUrl: string;
  readonly sourcingReportsUrl: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  logoutUrl = null;
  consumerKey = null;
  hvacShopURI = null;
  loggerURI = null;
  productId = null;
  production = false;
  redirectUrl = null;
  showToasts = false;
  tpaasUrl = null;
  clientIdQ = null;
  region = null;
  type = null;
  regionLocales = null;
  tradeServiceUrl = null;
  myProfileUrl = null;
  sourcingReportsUrl = null;
}

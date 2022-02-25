import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  applicationHome: string;
  readonly production: boolean;
  readonly type: string;
  applicationId: string;
  tpaasUrl: string;
  redirectUrl: string;
  clientIdQ: string;
  consumerKey: string;
  productId: string;
  logoutUrl: string;
  authenticationURI: string;
  authorizationURI: string;
  readonly licenseURI: string;
  readonly loggerURI: string;
  readonly showToasts: boolean;
  readonly applicationSettingsURI: string;
  readonly regionLocales: LocalesRecord;
  featureFlagURI: string;
  readonly aptrinsicKey: string;
  readonly termsURI: string;
  readonly distributorManagementURI: string;
  readonly logRocketKey: string;
  readonly connectURI: string;
  readonly connectLicensesURI: string;
  readonly extendedProjectsURI: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  applicationHome = null;
  production = null;
  type = null;
  applicationId = null;
  tpaasUrl = null;
  redirectUrl = null;
  clientIdQ = null;
  consumerKey = null;
  productId = null;
  logoutUrl = null;
  authenticationURI = null;
  authorizationURI = null;
  licenseURI = null;
  loggerURI = null;
  showToasts = null;
  applicationSettingsURI = null;
  regionLocales = null;
  featureFlagURI = null;
  aptrinsicKey = null;
  termsURI = null;
  distributorManagementURI = null;
  logRocketKey = null;
  connectURI = null;
  connectLicensesURI = null;
  extendedProjectsURI = null;
}

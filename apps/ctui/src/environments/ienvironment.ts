import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature } from '@hcworkspace/shared/mep-license-v3/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  applicationHome: string;
  readonly production: boolean;
  applicationId: string;
  readonly type: string;
  tpassUrl: string;
  redirectUrl: string;
  customAssemblyURI: string;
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
  readonly licenseFeatures: Array<Feature>;
  readonly termsCommonTag: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  applicationHome = null;
  production = null;
  type = null;
  applicationId = null;
  tpassUrl = null;
  redirectUrl = null;
  customAssemblyURI = null;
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
  licenseFeatures = null;
  termsCommonTag = null;
}

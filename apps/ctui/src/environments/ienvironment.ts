import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature } from '@hcworkspace/shared/mep-license-v3/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly applicationId: string;
  readonly applicationSettingsURI: string;
  readonly applicationHome: string;
  readonly aptrinsicKey: string;
  readonly assetManagerEnvironment: string;
  readonly assetURI: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly clientIdQ: string;
  readonly consumerKey: string;
  readonly featureFlagURI: string;
  readonly licenseFeatures: Array<Feature>;
  readonly licenseURI: string;
  readonly loggerURI: string;
  readonly logoutUrl: string;
  readonly logRocketKey: string;
  readonly productId: string;
  readonly production: boolean;
  readonly redirectUrl: string;
  readonly regionLocales: LocalesRecord;
  readonly showToasts: boolean;
  readonly termsCommonTag: string;
  readonly termsURI: string;
  readonly tpassUrl: string;
  readonly type: string;
  readonly topazURI: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  applicationId = null;
  applicationSettingsURI = null;
  applicationHome = null;
  aptrinsicKey = null;
  assetManagerEnvironment = null;
  assetURI = null;
  authenticationURI = null;
  authorizationURI = null;
  clientIdQ = null;
  consumerKey = null;
  featureFlagURI = null;
  licenseFeatures = null;
  licenseURI = null;
  loggerURI = null;
  logoutUrl = null;
  logRocketKey = null;
  productId = null;
  production = null;
  redirectUrl = null;
  regionLocales = null;
  showToasts = null;
  termsCommonTag = null;
  termsURI = null;
  tpassUrl = null;
  type = null;
  topazURI = null;
}

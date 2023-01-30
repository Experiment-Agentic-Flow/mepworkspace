import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly applicationHome: string;
  readonly applicationId: string;
  readonly applicationName: string;
  readonly applicationSettingsURI: string;
  readonly aptrinsicKey: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly clientIdQ: string;
  readonly connectLicensesURI: string;
  readonly connectURI: string;
  readonly consumerKey: string;
  readonly featureFlagURI: string;
  readonly features: IEnvironmentFeatures;
  readonly licenseFeatures: Array<Feature>;
  readonly licenseURI: string;
  readonly licenseURIv4: string;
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
  readonly tpaasUrl: string;
  readonly type: string;
  readonly mantaEmailServiceURI: string;
  readonly features: IEnvironmentFeatures;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  applicationHome = null;
  applicationId = null;
  applicationName = null;
  applicationSettingsURI = null;
  aptrinsicKey = null;
  authenticationURI = null;
  authorizationURI = null;
  clientIdQ = null;
  connectLicensesURI = null;
  connectURI = null;
  consumerKey = null;
  featureFlagURI = null;
  features = null;
  licenseFeatures = null;
  licenseURI = null;
  licenseURIv4 = null;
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
  tpaasUrl = null;
  type = null;
  mantaEmailServiceURI = null;
  features = null;
}

interface IEnvironmentFeatures {
  showBreadcrumbs: boolean;
}

interface IEnvironmentFeatures {
  useLicenseV4: LicenseV4Using
}

import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly ampURI: string;
  readonly applicationHome: string;
  readonly applicationId: string;
  readonly applicationSettingsURI: string;
  readonly aptrinsicKey: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly clientIdQ: string;
  readonly connectURI: string;
  readonly connectLicensesURI: string;
  readonly profilesURI: string;
  readonly extendedProjectsURI: string;
  readonly consumerKey: string;
  readonly shopDcsURI: string;
  readonly featureFlagURI: string;
  readonly licenseFeatures: Array<Feature>;
  readonly licenseURI: string;
  readonly licenseURIv4: string;
  readonly loggerURI: string;
  readonly logoutUrl: string;
  readonly logRocketKey: string;
  readonly productId: string;
  readonly production: boolean;
  readonly redirectUrl: string;
  readonly region: string;
  readonly regionLocales: LocalesRecord;
  readonly showToasts: boolean;
  readonly termsCommonTag: string;
  readonly tpaasUrl: string;
  readonly type: string;
  readonly mantaEmailServiceURI: string;
  readonly features: IEnvironmentFeatures;
  readonly regionKeys: string[];
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  ampURI = null;
  applicationHome = null;
  applicationId = null;
  applicationSettingsURI = null;
  aptrinsicKey = null;
  authenticationURI = null;
  authorizationURI = null;
  clientIdQ = null;
  connectURI = null;
  connectLicensesURI = null;
  profilesURI = null;
  extendedProjectsURI = null;
  consumerKey = null;
  shopDcsURI = null;
  featureFlagURI = null;
  licenseFeatures = null;
  licenseURI = null;
  licenseURIv4 = null;
  loggerURI = null;
  logoutUrl = null;
  logRocketKey = null;
  productId = null;
  production = null;
  redirectUrl = null;
  region = null;
  regionLocales = null;
  showToasts = null;
  termsCommonTag = null;
  tpaasUrl = null;
  type = null;
  mantaEmailServiceURI = null;
  features = null;
  regionKeys = null;
}

interface IEnvironmentFeatures {
  showBreadcrumbs: boolean;
  useLicenseV4: LicenseV4Using;
  isProjectAddressVisible: boolean;
}

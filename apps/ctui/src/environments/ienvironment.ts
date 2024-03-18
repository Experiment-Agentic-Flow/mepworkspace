import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly applicationId: string;
  readonly applicationSettingsURI: string;
  readonly applicationHome: string;
  readonly aptrinsicKey: string;
  readonly assetURI: string;
  readonly assemblyURI: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly clientIdQ: string;
  readonly consumerKey: string;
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
  readonly regionsIndustries: RegionIndustries[]; // TODO - not required anymore, to be removed when the Replace flag is deleted
  readonly showToasts: boolean;
  readonly termsCommonTag: string;
  readonly tpassUrl: string;
  readonly type: string;
  readonly topazURI: string;
  readonly topazDiscoveryURI: string;
  readonly features: IEnvironmentFeatures;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  applicationId = null;
  applicationSettingsURI = null;
  applicationHome = null;
  aptrinsicKey = null;
  assetURI = null;
  assemblyURI = null;
  authenticationURI = null;
  authorizationURI = null;
  clientIdQ = null;
  consumerKey = null;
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
  regionsIndustries = null;
  showToasts = null;
  termsCommonTag = null;
  tpassUrl = null;
  type = null;
  topazURI = null;
  topazDiscoveryURI = null;
  features = null;
}

interface IEnvironmentFeatures {
  showBreadcrumbs: boolean;
  useLicenseV4: LicenseV4Using
}

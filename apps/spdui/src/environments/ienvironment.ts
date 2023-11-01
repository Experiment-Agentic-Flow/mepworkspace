import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly aptrinsicKey: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly clientIdQ: string;
  readonly connectURI: string;
  readonly consumerKey: string;
  readonly extendedProjectsURI: string;
  readonly profilesURI: string;
  readonly loggerURI: string;
  readonly licenseURIv4: string;
  readonly productId: string;
  readonly production: boolean;
  readonly redirectUrl: string;
  readonly showToasts: boolean;
  readonly tpaasUrl: string;
  readonly type: string;
  readonly features: IEnvironmentFeatures;
  readonly licenseFeatures: Array<Feature>;
  readonly featureFlagURI: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  aptrinsicKey = null;
  authenticationURI = null;
  authorizationURI = null;
  clientIdQ = null;
  connectURI = null;
  consumerKey = null;
  extendedProjectsURI = null;
  profilesURI = null;
  loggerURI = null;
  licenseURIv4 = null;
  productId = null;
  production = null;
  redirectUrl = null;
  showToasts = null;
  tpaasUrl = null;
  type = null;
  features = null;
  licenseFeatures = null;
  featureFlagURI = null;
}

interface IEnvironmentFeatures {
  showBreadcrumbs: boolean;
  useLicenseV4: LicenseV4Using;
  isProjectAddressVisible: boolean;
}

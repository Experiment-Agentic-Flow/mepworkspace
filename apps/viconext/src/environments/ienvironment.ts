import { LicenseV4Using } from "@hcworkspace/shared/platform/mep-license/model";

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly production: boolean;
  readonly tpaasUrl: string;
  readonly redirectUrl: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly clientIdQ: string;
  readonly consumerKey: string;
  readonly productId: string;
  readonly logoutUrl: string;
  readonly type: string;
  readonly aptrinsicKey: string;
  readonly featureFlagURI: string;
  readonly VicoNext_Access: string;
  readonly applicationId : string;
  readonly quantityTakeoffURI: string;
  readonly annotationsStylesURI: string;
  readonly annotationsURI: string;
  readonly licenseURIv3: string;
  readonly licenseURIv4: string;
  readonly applicationSettingsURI: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  production = null;
  tpaasUrl = null;
  redirectUrl = null;
  authenticationURI = null;
  authorizationURI = null;
  clientIdQ = null;
  consumerKey = null;
  productId = null;
  logoutUrl = null;
  type = null;
  aptrinsicKey=null;
  featureFlagURI = null;
  VicoNext_Access = null;
  applicationId = null;
  quantityTakeoffURI = null;
  annotationsStylesURI = null;
  annotationsURI = null;
  licenseURIv3 = null;
  licenseURIv4 = null;
  applicationSettingsURI = null;
}

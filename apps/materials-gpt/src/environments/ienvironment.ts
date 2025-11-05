import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  // Features specific to agent chat environment
  readonly applicationHome: string;
  readonly applicationId: string;
  readonly applicationName: string;
  readonly aptrinsicKey: string;
  readonly clientIdQ: string;
  readonly featureFlagURI: string;
  readonly consumerKey: string;
  readonly logoutUrl: string;
  readonly productId: string;
  readonly production: boolean;
  readonly termsCommonTag: string;
  readonly features: IEnvironmentFeatures;
  readonly region: 'NA' | 'EU';
  readonly type: 'dev' | 'stg' | 'prod';
  readonly licenseFeatures: Array<Feature>;
  readonly redirectUrl: string;
  readonly tpaasUrl: string;
  readonly agentChatFeatures: IAgentChatEnvironmentFeatures;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  applicationHome = null;
  applicationId = null;
  applicationName = null;
  aptrinsicKey = null;
  clientIdQ = null;
  featureFlagURI = null;
  consumerKey = null;
  logoutUrl = null;
  productId = null;
  production = null;
  termsCommonTag = null;
  features = null;
  region = null;
  type = null;
  licenseFeatures = null;
  redirectUrl = null;
  tpaasUrl = null;
  agentChatFeatures = null;
  chatEnv = null;
  chatAgentId = null;
  agenticIframeUrl = null;
}

interface IEnvironmentFeatures {
  showBreadcrumbs: boolean;
  useLicenseV4: LicenseV4Using;
  isProjectAddressVisible: boolean;
  showDistributorStock: boolean;
  showCurrencySymbol: boolean;
  showRelationsAdditionalColumns: boolean;
}

interface IAgentChatEnvironmentFeatures {
  chatEnv: 'development' | 'stage';
  chatAgentId: string;
  agenticIframeUrl: string;
}

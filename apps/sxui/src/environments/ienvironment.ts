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
  readonly profilesURI: string;
  readonly connectURI: string;
  readonly consumerKey: string;
  readonly contentPricingSignalrURI: string;
  readonly contentProcurementManagerSignalrURI: string;
  readonly contentProcurementManagerURI: string;
  readonly distributorManagementURI: string;
  readonly relationshipManagerURI: string;
  readonly distributorIntegrationURI: string;
  readonly distributorPricingURI: string;
  readonly extendedProjectsURI: string;
  readonly featureFlagURI: string;
  readonly jobContentUrl: string;
  readonly modelItemUrl: string;
  readonly licenseFeatures: Array<Feature>;
  readonly licenseURI: string;
  readonly licenseURIv4: string;
  readonly loggerURI: string;
  readonly logoutUrl: string;
  readonly logRocketKey: string;
  readonly distributorURI: string;
  readonly distributorFilesServiceURI: string;
  readonly contractorURI: string;
  readonly procurementOrderURI: string;
  readonly contractorIntegrationURI: string;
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
  readonly requestSupplierFromAddress: string;
  readonly requestSupplierFromName: string;
  readonly requestSupplierToAddress: string;
  readonly requestSupplierToName: string;
  readonly features: IEnvironmentFeatures;
  readonly topazDiscoveryURI: string,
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
  profilesURI = null;
  connectURI = null;
  consumerKey = null;
  contentProcurementManagerSignalrURI = null;
  contentProcurementManagerURI = null;
  contentPricingSignalrURI = null;
  distributorManagementURI = null;
  relationshipManagerURI = null;
  distributorIntegrationURI = null;
  distributorPricingURI = null;
  extendedProjectsURI = null;
  featureFlagURI = null;
  jobContentUrl = null;
  modelItemUrl = null;
  licenseFeatures = null;
  licenseURI = null;
  licenseURIv4 = null;
  loggerURI = null;
  logoutUrl = null;
  logRocketKey = null;
  procurementOrderURI = null;
  contractorIntegrationURI = null;
  productId = null;
  production = null;
  distributorURI = null;
  distributorFilesServiceURI = null;
  contractorURI = null;
  redirectUrl = null;
  regionLocales = null;
  showToasts = null;
  termsCommonTag = null;
  termsURI = null;
  tpaasUrl = null;
  type = null;
  mantaEmailServiceURI = null;
  requestSupplierFromAddress = null;
  requestSupplierFromName = null;
  requestSupplierToAddress = null;
  requestSupplierToName = null;
  features = null;
  topazDiscoveryURI = null;
}

interface IEnvironmentFeatures {
  showBreadcrumbs: boolean;
  useLicenseV4: LicenseV4Using;
  isProjectAddressVisible: boolean;
  showDistributorStock: boolean;
  showCurrencySymbol: boolean;
  showVendorCode: boolean;
}

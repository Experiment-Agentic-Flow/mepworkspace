import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'supplier-xchange',
  applicationName: 'SupplierXchange',
  applicationSettingsURI: 'https://services.trimbleplatform.com/applicationsettings',
  aptrinsicKey: 'AP-HULTHRGJRD8X-2',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  profilesURI: 'https://cloud.api.trimble.com/access-management/1.0/profiles',
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  consumerKey: 'f6995a2e-1804-4498-a435-67e368fd132b',
  contentPricingSignalrURI: 'https://services.trimbleplatform.com/contentpricingmanager/contentpricingsignalrhub',
  contentProcurementManagerURI: 'https://services.trimbleplatform.com/contentprocurementmanager',
  distributorManagementURI: 'https://cloud.api.trimble.com/supplier-xchange/distributor-relationship',
  distributorIntegrationURI: 'https://cloud.api.trimble.com/supplier-xchange/distributor-integration/v3',
  distributorPricingURI: 'https://services.trimbleplatform.com/contentpricingmanager/distributorpricing',
  extendedProjectsURI: 'https://cloud.api.trimble.com/estimation-mep/extendedprojects/v1',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://services.trimbleplatform.com/licenses/v3',
  licenseURIv4: 'https://services.trimbleplatform.com/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logRocketKey: 'nrtgow/supplier-xchange',
  procurementOrderURI: 'https://cloud.api.trimble.com/supplier-xchange/procurementorder',
  contractorIntegrationURI: 'https://cloud.api.trimble.com/supplier-xchange/contractor-integration/v3',
  productId: '034e1eb1-10c4-455a-a2fc-ed5fb532c84e',
  production: true,
  redirectUrl: 'https://supplierxchange.trimble.com/login',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  regionLocales: { US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep_sxui_prod&response_type=code&redirect_uri=',
  type: 'prod',
  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',
  requestSupplierFromAddress: 'noreply@trimble.com',
  requestSupplierFromName: 'Trade Service',
  requestSupplierToAddress: 'tod_moore@trimble.com',
  requestSupplierToName: 'Tod Moore',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true
  }
};

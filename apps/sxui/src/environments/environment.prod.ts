import { LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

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
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  consumerKey: 'f6995a2e-1804-4498-a435-67e368fd132b',
  contentPricingSignalrURI: 'https://services.trimbleplatform.com/contentpricingmanager/contentpricingsignalrhub',
  contentProcurementManagerURI: 'https://services.trimbleplatform.com/contentprocurementmanager/bom',
  distributorManagementURI: 'https://cloud.api.trimble.com/topaz/distributor-relationship',
  distributorPricingURI: 'https://services.trimbleplatform.com/contentpricingmanager/distributorpricing',
  extendedProjectsURI: 'https://services.trimbleplatform.com/extendedprojects',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://services.trimbleplatform.com/licenses/v3',
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logRocketKey: 'nrtgow/construction-xchange',
  procurementOrderURI: 'https://services.trimbleplatform.com/procurementorder',
  productId: '034e1eb1-10c4-455a-a2fc-ed5fb532c84e',
  production: true,
  redirectUrl: 'https://supplierxchange.trimble.com/login',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  regionLocales: { US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep_sxui_prod&response_type=code&redirect_uri=',
  type: 'prod',
};

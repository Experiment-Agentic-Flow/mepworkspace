import { LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'supplier-xchange',
  applicationName: 'SupplierXchange',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: 'AP-HULTHRGJRD8X-2-4',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '39ae41e4-03ef-45b0-bf58-367f9f69db1d',
  contentPricingSignalrURI: 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/contentpricingsignalrhub', //'http://localhost:60015/contentpricingmanager/contentpricingsignalrhub',
  contentProcurementManagerURI: 'https://dev-services.trimbleplatform.ninja/contentprocurementmanager/bom',
  //contentProcurementManagerURI: 'http://localhost:39417/contentprocurementmanager/bom',
  distributorManagementURI: 'https://cloud.dev.api.trimblecloud.com/topaz/distributor-relationship',
  distributorPricingURI: 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/distributorpricing',
  //distributorPricingURI: 'http://localhost:60015/contentpricingmanager/distributorpricing',
  extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects', // http://localhost:35663/extendedprojects
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/construction-xchange',
  procurementOrderURI: 'https://dev-services.trimbleplatform.ninja/procurementorder',
  //procurementOrderURI: 'http://localhost:52104/procurementorder',
  productId: '0e02177b-bae3-4303-979b-75eb23dd91d4',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  regionLocales: { US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices', //"http://localhost:50010/termsofservices";
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_local&response_type=code&redirect_uri=',
  type: 'dev',
};

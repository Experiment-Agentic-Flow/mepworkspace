import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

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
  profilesURI: 'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0/profiles',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '39ae41e4-03ef-45b0-bf58-367f9f69db1d',
  contentPricingSignalrURI: 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/contentpricingsignalrhub', //'http://localhost:60015/contentpricingmanager/contentpricingsignalrhub',

  contentProcurementManagerURI: 'https://dev-services.trimbleplatform.ninja/contentprocurementmanager',
  // contentProcurementManagerURI: 'http://localhost:39417/contentprocurementmanager',

  distributorManagementURI: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/distributor-relationship',
  distributorIntegrationURI: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/distributor-integration/v3',
  distributorPricingURI: 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/distributorpricing',
  relationshipsManagerUrl: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/relationship-manager',
  distributorServiceUrl: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/distributor',
  contractorServiceUrl: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/contractor',
  //distributorPricingURI: 'http://localhost:60015/contentpricingmanager/distributorpricing',
  extendedProjectsURI: 'https://cloud.stage.api.trimblecloud.com/estimation-mep/extendedprojects/v1',
  //extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects', // http://localhost:35663/extendedprojects
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  jobContentUrl: 'https://cloud.dev.api.trimblecloud.com/estimation-mep/fileuploads/v1', // 'http://localhost:4801/api'
  modelItemUrl: 'https://cloud.dev.api.trimblecloud.com/supplychain/modellineitem/v1', //'http://localhost:4801/api', 
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://dev-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/supplier-xchange',
  procurementOrderURI: 'https://dev-services.trimbleplatform.ninja/procurementorder',
  contractorIntegrationURI: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/contractor-integration/v3',
  //procurementOrderURI: 'http://localhost:52104/procurementorder',
  productId: '0e02177b-bae3-4303-979b-75eb23dd91d4',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  regionLocales: { US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices', //'https://localhost:50010/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_local&response_type=code&redirect_uri=',
  type: 'dev',
  mantaEmailServiceURI: 'https://dev-services.trimbleplatform.ninja/emails',
  requestSupplierFromAddress: 'noreply@trimble.com',
  requestSupplierFromName: 'Trade Service',
  requestSupplierToAddress: 'suppliertoaddress_local@mailinator.com',
  requestSupplierToName: 'Supplier To Name',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showVendorCode: true,
  },
  topazDiscoveryURI: 'https://cloud.dev.api.trimblecloud.com/topaz',
};

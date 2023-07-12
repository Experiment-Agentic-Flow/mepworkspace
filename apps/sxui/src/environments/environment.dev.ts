import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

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
  profilesURI:'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0/profiles',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '7110a809-a1e0-438e-84d8-e81ff61bbbe9',
  contentPricingSignalrURI: 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/contentpricingsignalrhub',
  contentProcurementManagerURI: 'https://dev-services.trimbleplatform.ninja/contentprocurementmanager',
  distributorManagementURI: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/distributor-relationship',
  distributorIntegrationURI: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/distributor-integration/v3',
  distributorPricingURI: 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/distributorpricing',
  extendedProjectsURI: 'https://cloud.stage.api.trimblecloud.com/estimation-mep/extendedprojects/v1',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  jobContentUrl: 'https://cloud.dev.api.trimblecloud.com/estimation-mep/supplychain/v1',
  modelItemUrl: 'https://cloud.dev.api.trimblecloud.com/supplychain/modellineitem/v1',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://dev-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/supplier-xchange',
  procurementOrderURI: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/procurementorder',
  contractorIntegrationURI: 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/contractor-integration/v3',
  productId: '45b59d64-4284-48f5-9e74-5004e5c4da1e',
  production: false,
  redirectUrl: 'https://dev-sxui.trimbleplatform.ninja/login',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_dev&response_type=code&redirect_uri=',
  type: 'dev',
  mantaEmailServiceURI: 'https://dev-services.trimbleplatform.ninja/emails',
  requestSupplierFromAddress: 'noreply@trimble.com',
  requestSupplierFromName: 'Trade Service',
  requestSupplierToAddress: 'suppliertoaddress_dev@mailinator.com',
  requestSupplierToName: 'Supplier To Name',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true
  }
};

import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';
import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'supplier-xchange',
  applicationName: 'SupplierXchange',
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: 'AP-HULTHRGJRD8X-2-2',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  profilesURI: 'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0/profiles',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '1aab3b24-be8b-4239-b600-6695993e1d64',
  extendedProjectsURI: 'https://cloud.stage.api.trimblecloud.com/estimation-mep/extendedprojects/v1',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  jobContentUrl: 'https://cloud.stage.api.trimblecloud.com/estimation-mep/fileuploads/v1',
  modelItemUrl: 'https://cloud.stage.api.trimblecloud.com/supplychain/modellineitem/v1',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://stg-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/supplier-xchange',
  productId: '95dd6a01-315b-4f64-b915-27222d3a2a24',
  production: true,
  redirectUrl: 'https://stg-sxui.trimbleplatform.ninja/login',
  region: 'NA',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_stg&response_type=code&redirect_uri=',
  type: 'stg',
  mantaEmailServiceURI: 'https://stg-services.trimbleplatform.ninja/emails',
  requestSupplierFromAddress: 'noreply@trimble.com',
  requestSupplierFromName: 'Trade Service',
  requestSupplierToAddress: 'suppliertoaddress_stg@mailinator.com',
  requestSupplierToName: 'Supplier To Name',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
  topazDiscoveryURI: 'https://cloud.stage.api.trimblecloud.com/topaz',
};

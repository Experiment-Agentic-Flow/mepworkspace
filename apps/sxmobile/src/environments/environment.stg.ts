import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'sxmobile',
  applicationName: 'SupplierXchange Mobile',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '89ca8c3e-5e48-405a-b6aa-5271b88d466a',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://stg-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '0f8b60e5-fa7c-4c20-a90b-d77e48de9856',
  production: false,
  redirectUrl: 'https://stg-sxmobile.trimbleplatform.ninja/login',
  region: 'NA',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_sxmobile_stg&response_type=code&redirect_uri=',
  type: 'stg',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};

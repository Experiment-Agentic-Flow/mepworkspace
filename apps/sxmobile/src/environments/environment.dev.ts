import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'sxmobile',
  applicationName: 'SupplierXchange Mobile',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: 'db5ec075-da55-4c43-bf44-5edc434370b1',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://dev-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: 'd99f3d7d-b452-4fbb-82e7-1b507fe6bccd',
  production: false,
  redirectUrl: 'https://dev-sxmobile.trimbleplatform.ninja/login',
  region: 'NA',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_sxmobile_dev&response_type=code&redirect_uri=',
  type: 'dev',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};

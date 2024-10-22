import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'vendorweb3d',
  applicationName: 'VendorWeb3D',
  clientIdQ: '&client_id=',
  consumerKey: 'f0266020-50af-4341-abe2-d8bbfc82ad6b',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-3D-FERG-C-SU', licenseType: LicenseType.EmsNamed }],
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: '00a6eb6d-aa76-460b-9afa-c57a8f8250bd',
  production: true,
  redirectUrl: 'https://vendorweb3d.trimble.com/login',
  region: 'NA',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20mep_vendorweb3d_prod&response_type=code&redirect_uri=',
  type: 'prod',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',
};

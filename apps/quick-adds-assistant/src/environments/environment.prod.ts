import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'quick-adds-assistant',
  applicationName: 'QuickAddsAssistant',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2',
  clientIdQ: '&client_id=',
  consumerKey: 'a788d955-91d0-4af9-87f4-6dcf01fc45a39',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-3D-FERG-C-SU', licenseType: LicenseType.EmsNamed }],
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: '00a6eb6d-aa76-460b-9afa-c57a8f8250bd',
  production: true,
  redirectUrl: 'https://quick-adds-assistant-na.trimbleplatform.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20mep_quick-adds-assistant_prod&response_type=code&redirect_uri=',
  type: 'prod',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};

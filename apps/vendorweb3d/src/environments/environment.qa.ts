import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'vendorweb3d',
  applicationName: 'VendorWeb3D',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2-2',
  clientIdQ: '&client_id=',
  consumerKey: 'a3f1e44a-e642-4f25-993a-f7f23750f6a0',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-3D-FERG-C-SU', licenseType: LicenseType.EmsNamed }],
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '57f30bf5-affb-4388-be70-69298e8c97d0',
  production: false,
  redirectUrl: 'https://qa-vendorweb3d.mepdevelopment.net/login',
  region: 'NA',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_vendorweb3d_qa&response_type=code&redirect_uri=',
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

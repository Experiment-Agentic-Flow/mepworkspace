import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'building-materials',
  applicationName: 'BuildingMaterials',
  aptrinsicKey: '',
  clientIdQ: '&client_id=',
  consumerKey: '2818fd58-229d-4a2c-bee1-44618e5dfa3b',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: 'a92dad1d-2c24-4033-830c-9290bb0f3019',
  production: true,
  redirectUrl: 'https://trimble-building-materials.trimbleplatform.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20agents%20mep_buildingmaterials_prod%20Building-Materials-Sourcing&response_type=code&redirect_uri=',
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

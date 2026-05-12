import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'building-materials-publications',
  applicationName: 'BuildingMaterialsPublications',
  aptrinsicKey: '',
  clientIdQ: '&client_id=',
  consumerKey: '979ce788-1563-49d1-b8c6-ca3a76b43359',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: '81c24143-fb49-4cea-a649-ccb4034682a0',
  production: true,
  redirectUrl: 'https://trimble-building-materials-publications.trimbleplatform.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl: 
    'https://id.trimble.com/oauth/authorize?scope=openid%20agents%20mep_buildingmaterialspublications_prod%20Building-Materials-Publications-prod&response_type=code&redirect_uri=',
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
